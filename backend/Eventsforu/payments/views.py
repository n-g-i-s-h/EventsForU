
import re
import requests
import logging

from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework.permissions import AllowAny

from tickets.models import TicketPurchase
from .models import MpesaPayment
from .mpesa import initiate_stk_push

from decimal import Decimal
from django.db import transaction
from rest_framework.parsers import JSONParser


def normalize_phone_number(phone):
    phone = re.sub(r"\D", "", phone)

    if phone.startswith("0") and len(phone) == 10:
        return "254" + phone[1:]

    if phone.startswith("254") and len(phone) == 12:
        return phone

    if phone.startswith("7") and len(phone) == 9:
        return "254" + phone

    return None


class InitiateMpesaPaymentView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        purchase_id = request.data.get("purchase_id")
        supplied_phone = request.data.get("phone_number")

        if not purchase_id or not supplied_phone:
            return Response(
                {"error": "Purchase ID and phone number are required."},
                status=status.HTTP_400_BAD_REQUEST
            )

        try:
            purchase = TicketPurchase.objects.select_related(
                "registration"
            ).get(id=purchase_id)
        except TicketPurchase.DoesNotExist:
            return Response(
                {"error": "Ticket purchase not found."},
                status=status.HTTP_404_NOT_FOUND
            )

        if purchase.payment_status != "pending":
            return Response(
                {"error": "This purchase is not awaiting payment."},
                status=status.HTTP_400_BAD_REQUEST
            )

        phone_number = normalize_phone_number(supplied_phone)
        registered_phone = normalize_phone_number(
            purchase.registration.phone
        )

        if not phone_number or phone_number != registered_phone:
            return Response(
                {"error": "The phone number does not match the registration."},
                status=status.HTTP_400_BAD_REQUEST
            )

        if purchase.total_amount <= 0:
            return Response(
                {"error": "Invalid payment amount."},
                status=status.HTTP_400_BAD_REQUEST
            )

        payment = MpesaPayment.objects.create(
            ticket_purchase=purchase,
            phone_number=phone_number,
            amount=purchase.total_amount,
            status="initiated"
        )

        try:
            result = initiate_stk_push(
                phone_number=phone_number,
                amount=purchase.total_amount,
                account_reference=f"Ticket{purchase.id}"
            )

            if result.get("ResponseCode") != "0":
                payment.status = "failed"
                payment.result_description = result.get(
                    "ResponseDescription",
                    "STK Push request was not accepted."
                )
                payment.save()

                return Response(
                    {"error": payment.result_description},
                    status=status.HTTP_400_BAD_REQUEST
                )

            payment.merchant_request_id = result.get(
                "MerchantRequestID"
            )
            payment.checkout_request_id = result.get(
                "CheckoutRequestID"
            )
            payment.result_description = result.get(
                "CustomerMessage", "STK Push sent successfully."
            )
            payment.save()

            return Response(
                {
                    "message": "STK Push sent successfully. Check your phone.",
                    "payment_id": payment.id,
                    "checkout_request_id": payment.checkout_request_id,
                    "customer_message": payment.result_description
                },
                status=status.HTTP_200_OK
            )

        except requests.RequestException:
            payment.status = "failed"
            payment.result_description = (
                "Could not communicate with the M-Pesa service."
            )
            payment.save()

            return Response(
                {"error": payment.result_description},
                status=status.HTTP_502_BAD_GATEWAY
            )



logger = logging.getLogger(__name__)


class MpesaCallbackView(APIView):
    permission_classes = [AllowAny]
    parser_classes = [JSONParser]

    def post(self, request):
        callback = request.data.get("Body", {}).get("stkCallback", {})

        checkout_id = callback.get("CheckoutRequestID")
        result_code = callback.get("ResultCode")
        result_description = callback.get("ResultDesc", "")

        if not checkout_id or result_code is None:
            logger.error("Invalid M-Pesa callback received.")
            return Response(
                {"ResultCode": 0, "ResultDesc": "Accepted"},
                status=status.HTTP_200_OK
            )

        try:
            with transaction.atomic():
                payment = MpesaPayment.objects.select_for_update().get(
                    checkout_request_id=checkout_id
                )

                # Prevent duplicate callback processing.
                if payment.status in ["success", "failed"]:
                    return Response(
                        {"ResultCode": 0, "ResultDesc": "Accepted"},
                        status=status.HTTP_200_OK
                    )

                payment.result_code = str(result_code)
                payment.result_description = result_description

                # A ResultCode of 0 indicates successful payment.
                if str(result_code) == "0":
                    metadata = callback.get(
                        "CallbackMetadata", {}
                    ).get("Item", [])

                    details = {
                        item.get("Name"): item.get("Value")
                        for item in metadata
                    }

                    receipt = details.get("MpesaReceiptNumber")
                    amount = details.get("Amount")
                    phone = details.get("PhoneNumber")

                    # Validate essential transaction details.
                    if not receipt or amount is None or phone is None:
                        logger.error(
                            "Incomplete successful callback: %s",
                            checkout_id
                        )
                        return Response(
                            {"ResultCode": 0, "ResultDesc": "Accepted"},
                            status=status.HTTP_200_OK
                        )

                    if Decimal(str(amount)) != payment.amount:
                        logger.error(
                            "Payment amount mismatch: %s",
                            checkout_id
                        )
                        return Response(
                            {"ResultCode": 0, "ResultDesc": "Accepted"},
                            status=status.HTTP_200_OK
                        )

                    if str(phone) != payment.phone_number:
                        logger.error(
                            "Payment phone number mismatch: %s",
                            checkout_id
                        )
                        return Response(
                            {"ResultCode": 0, "ResultDesc": "Accepted"},
                            status=status.HTTP_200_OK
                        )

                    if MpesaPayment.objects.filter(
                        mpesa_receipt_number=receipt
                    ).exclude(id=payment.id).exists():
                        logger.error(
                            "Duplicate M-Pesa receipt: %s",
                            receipt
                        )
                        return Response(
                            {"ResultCode": 0, "ResultDesc": "Accepted"},
                            status=status.HTTP_200_OK
                        )

                    purchase = TicketPurchase.objects.select_for_update().get(
                        id=payment.ticket_purchase_id
                    )

                    if purchase.payment_status == "paid":
                        logger.warning(
                            "Purchase already paid: %s", purchase.id
                        )
                        return Response(
                            {"ResultCode": 0, "ResultDesc": "Accepted"},
                            status=status.HTTP_200_OK
                        )

                    payment.status = "success"
                    payment.mpesa_receipt_number = receipt
                    payment.save()

                    purchase.payment_status = "paid"
                    purchase.save(update_fields=["payment_status"])

                    registration = purchase.registration
                    registration.payment_status = "paid"
                    registration.save(update_fields=["payment_status"])

                else:
                    # Failed or cancelled payment attempt.
                    payment.status = "failed"
                    payment.save()

                    # Keep the purchase pending so the guest can retry.
                    logger.info(
                        "M-Pesa payment failed: %s - %s",
                        checkout_id,
                        result_description
                    )

        except MpesaPayment.DoesNotExist:
            logger.error(
                "No payment found for CheckoutRequestID: %s",
                checkout_id
            )

        except Exception:
            logger.exception("Error processing M-Pesa callback.")

        return Response(
            {"ResultCode": 0, "ResultDesc": "Accepted"},
            status=status.HTTP_200_OK
        )


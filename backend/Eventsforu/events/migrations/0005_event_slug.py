
from django.db import migrations, models
from django.utils.text import slugify


def generate_existing_slugs(apps, schema_editor):
    Event = apps.get_model('events', 'Event')

    for event in Event.objects.all().order_by('id'):
        base_slug = slugify(event.title) or f"event-{event.id}"
        slug = base_slug
        counter = 1

        while Event.objects.filter(slug=slug).exclude(id=event.id).exists():
            slug = f"{base_slug}-{counter}"
            counter += 1

        event.slug = slug
        event.save(update_fields=['slug'])


class Migration(migrations.Migration):

    dependencies = [
        ("events", "0004_event_capacity_event_is_public_and_more"),
    ]

    operations = [
        migrations.AddField(
            model_name="event",
            name="slug",
            field=models.SlugField(
                blank=True,
                max_length=220,
                null=True, db_index=False
            ),
        ),
        migrations.RunPython(
            generate_existing_slugs,
            migrations.RunPython.noop
        ),
        migrations.AlterField(
            model_name="event",
            name="slug",
            field=models.SlugField(
                blank=True,
                max_length=220,
                unique=True,  db_index=False
            ),
        ),
    ]

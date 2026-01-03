import json
from pathlib import Path

from django.core.management.base import BaseCommand, CommandError
from django.utils.dateparse import parse_datetime
from django.utils import timezone

from comments.models import Comment


class Command(BaseCommand):
    help = "Load initial comments from a JSON file into the database (idempotent)."

    def add_arguments(self, parser):
        parser.add_argument(
            "json_path",
            nargs="?",
            default="comments.json",
            help="Path to comments.json (default: comments.json in project root)",
        )

    def handle(self, *args, **options):
        json_path = Path(options["json_path"])

        if not json_path.exists():
            raise CommandError(f"JSON file not found: {json_path.resolve()}")

        try:
            data = json.loads(json_path.read_text(encoding="utf-8"))
        except Exception as e:
            raise CommandError(f"Failed to read/parse JSON: {e}")

        if "comments" not in data or not isinstance(data["comments"], list):
            raise CommandError("Invalid JSON format: expected top-level key 'comments' as a list")

        created = 0
        updated = 0

        for item in data["comments"]:
            try:
                raw_id = item.get("id")
                if raw_id is None:
                    raise ValueError("missing id")
                cid = int(raw_id)

                author = item.get("author", "").strip()
                text = item.get("text", "")
                raw_date = item.get("date")
                likes = int(item.get("likes", 0) or 0)
                image = (item.get("image") or "").strip()

                dt = parse_datetime(raw_date) if raw_date else None
                if dt is None:
                    dt = timezone.now()
                elif timezone.is_naive(dt):
                    dt = timezone.make_aware(dt, timezone=timezone.utc)

            except Exception as e:
                self.stderr.write(self.style.WARNING(f"Skipping invalid item {item}: {e}"))
                continue

            obj, was_created = Comment.objects.update_or_create(
                id=cid,
                defaults={
                    "author": author,
                    "text": text,
                    "created_at": dt,
                    "likes": likes,
                    "image": image,
                },
            )

            if was_created:
                created += 1
            else:
                updated += 1

        self.stdout.write(self.style.SUCCESS(
            f"Done. created={created}, updated={updated}, total_in_db={Comment.objects.count()}"
        ))

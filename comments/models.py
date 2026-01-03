from django.db import models


class Comment(models.Model):
    author = models.CharField(max_length=100)
    text = models.TextField()

    created_at = models.DateTimeField()

    likes = models.IntegerField(default=0)
    image = models.CharField(max_length=500, blank=True, default="")

    def __str__(self) -> str:
        return f"{self.author}: {self.text[:30]}"

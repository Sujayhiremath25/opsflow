from rest_framework import serializers
from .models import Project

class ProjectSerializer(serializers.ModelSerializer):
    
    class Meta:
        model = Project
        fields ="__all__"
        
    def validate(self, data):
        start_date = data.get("start_date", getattr(self.instance,"start_date",None))
        due_date = data.get("due_date", getattr(self.instance, "due_date", None))
        
        if start_date and due_date and due_date < start_date:
            raise serializers.ValidationError(
                "Due date cannot be before start date."
            )
        return data
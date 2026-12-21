from django.http import JsonResponse
from django.db import connection

def health_check(request):
    try:
        connection.ensure_connection()
        
        return JsonResponse({
            "status":"success",
            "message":"OpsFlow API is running",
            "database":"connected"
        })
    except Exception:
        return JsonResponse({
            "status":"error",
            "database":"disconnected"
        },status=503)
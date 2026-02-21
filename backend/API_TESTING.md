# API Testing Guide

## Prerequisites
- Ensure MongoDB is connected (update `.env` with actual password)
- Server running on `http://localhost:5000`

## 1. Register a New User

```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d "{\"name\":\"John Doe\",\"email\":\"john@example.com\",\"password\":\"password123\",\"weight\":75,\"height\":180,\"bloodType\":\"O+\"}"
```

**Save the token from the response!**

## 2. Login

```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d "{\"email\":\"john@example.com\",\"password\":\"password123\"}"
```

## 3. Get Current User Profile

```bash
curl -X GET http://localhost:5000/api/auth/me \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

## 4. Create Health Stats

```bash
curl -X POST http://localhost:5000/api/stats \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -H "Content-Type: application/json" \
  -d "{\"steps\":8000,\"calories\":2200,\"distance\":5.5,\"sleepHours\":7.5,\"waterLiters\":2.0}"
```

## 5. Get Today's Stats

```bash
curl -X GET http://localhost:5000/api/stats/today \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

## 6. Get Monthly Stats

```bash
curl -X GET http://localhost:5000/api/stats/monthly \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

## 7. Create Schedule

```bash
curl -X POST http://localhost:5000/api/schedule \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -H "Content-Type: application/json" \
  -d "{\"title\":\"Morning Workout\",\"date\":\"2026-02-15\",\"startTime\":\"07:00\",\"endTime\":\"08:00\"}"
```

## 8. Get All Schedules

```bash
curl -X GET http://localhost:5000/api/schedule \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

## PowerShell Commands (Windows)

### Register
```powershell
Invoke-RestMethod -Uri "http://localhost:5000/api/auth/register" -Method POST -ContentType "application/json" -Body '{"name":"John Doe","email":"john@example.com","password":"password123","weight":75,"height":180,"bloodType":"O+"}'
```

### Login
```powershell
$response = Invoke-RestMethod -Uri "http://localhost:5000/api/auth/login" -Method POST -ContentType "application/json" -Body '{"email":"john@example.com","password":"password123"}'
$token = $response.token
```

### Get Profile
```powershell
Invoke-RestMethod -Uri "http://localhost:5000/api/auth/me" -Method GET -Headers @{Authorization="Bearer $token"}
```

### Create Stats
```powershell
Invoke-RestMethod -Uri "http://localhost:5000/api/stats" -Method POST -ContentType "application/json" -Headers @{Authorization="Bearer $token"} -Body '{"steps":8000,"calories":2200,"distance":5.5,"sleepHours":7.5,"waterLiters":2.0}'
```

### Get Today's Stats
```powershell
Invoke-RestMethod -Uri "http://localhost:5000/api/stats/today" -Method GET -Headers @{Authorization="Bearer $token"}
```

### Create Schedule
```powershell
Invoke-RestMethod -Uri "http://localhost:5000/api/schedule" -Method POST -ContentType "application/json" -Headers @{Authorization="Bearer $token"} -Body '{"title":"Morning Workout","date":"2026-02-15","startTime":"07:00","endTime":"08:00"}'
```

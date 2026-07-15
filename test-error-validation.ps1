# PowerShell script untuk testing Error Validation Task Manager API

Write-Host "===== Task Manager API Error Validation Testing =====" -ForegroundColor Cyan
Write-Host ""

$baseUrl = "http://localhost:3000"
$testsPassed = 0
$testsFailed = 0

function Test-ErrorResponse {
    param(
        [string]$testName,
        [int]$expectedStatus,
        [scriptblock]$action
    )
    
    Write-Host "Testing: $testName" -ForegroundColor Yellow
    try {
        & $action
        Write-Host "✗ FAILED: Expected error but request succeeded" -ForegroundColor Red
        $script:testsFailed++
    } catch {
        $statusCode = $_.Exception.Response.StatusCode.value__
        $errorBody = $_.ErrorDetails.Message | ConvertFrom-Json
        
        if ($statusCode -eq $expectedStatus -and $errorBody.error -eq $true) {
            Write-Host "✓ PASSED: Status $statusCode - $($errorBody.message)" -ForegroundColor Green
            $script:testsPassed++
        } else {
            Write-Host "✗ FAILED: Expected status $expectedStatus, got $statusCode" -ForegroundColor Red
            Write-Host "  Message: $($errorBody.message)" -ForegroundColor Gray
            $script:testsFailed++
        }
    }
    Write-Host ""
}

# Test 1: Empty title
Test-ErrorResponse "Empty title validation" 400 {
    $body = @{title=''} | ConvertTo-Json
    Invoke-RestMethod -Uri "$baseUrl/api/tasks" -Method Post -Body $body -ContentType "application/json"
}

# Test 2: Missing title
Test-ErrorResponse "Missing title validation" 400 {
    $body = @{description='test'} | ConvertTo-Json
    Invoke-RestMethod -Uri "$baseUrl/api/tasks" -Method Post -Body $body -ContentType "application/json"
}

# Test 3: Invalid status
Test-ErrorResponse "Invalid status validation" 400 {
    $body = @{title='Test'; status='invalid'} | ConvertTo-Json
    Invoke-RestMethod -Uri "$baseUrl/api/tasks" -Method Post -Body $body -ContentType "application/json"
}

# Test 4: Invalid date format
Test-ErrorResponse "Invalid date format validation" 400 {
    $body = @{title='Test'; due_date='2026/08/01'} | ConvertTo-Json
    Invoke-RestMethod -Uri "$baseUrl/api/tasks" -Method Post -Body $body -ContentType "application/json"
}

# Test 5: Invalid date value
Test-ErrorResponse "Invalid date value validation" 400 {
    $body = @{title='Test'; due_date='2026-13-45'} | ConvertTo-Json
    Invoke-RestMethod -Uri "$baseUrl/api/tasks" -Method Post -Body $body -ContentType "application/json"
}

# Test 6: Task not found
Test-ErrorResponse "Task not found (GET)" 404 {
    Invoke-RestMethod -Uri "$baseUrl/api/tasks/9999" -Method Get
}

# Test 7: Task not found (UPDATE)
Test-ErrorResponse "Task not found (PUT)" 404 {
    $body = @{title='Updated'} | ConvertTo-Json
    Invoke-RestMethod -Uri "$baseUrl/api/tasks/9999" -Method Put -Body $body -ContentType "application/json"
}

# Test 8: Task not found (DELETE)
Test-ErrorResponse "Task not found (DELETE)" 404 {
    Invoke-RestMethod -Uri "$baseUrl/api/tasks/9999" -Method Delete
}

# Test 9: Invalid ID format
Test-ErrorResponse "Invalid task ID format" 400 {
    Invoke-RestMethod -Uri "$baseUrl/api/tasks/abc" -Method Get
}

# Test 10: Update with empty title
Test-ErrorResponse "Update with empty title" 400 {
    $body = @{title=''} | ConvertTo-Json
    Invoke-RestMethod -Uri "$baseUrl/api/tasks/1" -Method Put -Body $body -ContentType "application/json"
}

# Test 11: Update with invalid status
Test-ErrorResponse "Update with invalid status" 400 {
    $body = @{status='pending'} | ConvertTo-Json
    Invoke-RestMethod -Uri "$baseUrl/api/tasks/1" -Method Put -Body $body -ContentType "application/json"
}

# Test 12: Undefined route
Test-ErrorResponse "Undefined route" 404 {
    Invoke-RestMethod -Uri "$baseUrl/api/undefined" -Method Get
}

Write-Host "===== Test Summary =====" -ForegroundColor Cyan
Write-Host "Passed: $testsPassed" -ForegroundColor Green
if ($testsFailed -eq 0) {
    Write-Host "Failed: $testsFailed" -ForegroundColor Green
} else {
    Write-Host "Failed: $testsFailed" -ForegroundColor Red
}
$total = $testsPassed + $testsFailed
Write-Host "Total:  $total" -ForegroundColor Cyan

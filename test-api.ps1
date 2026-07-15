# PowerShell script untuk testing API Task Manager

Write-Host "===== Task Manager API Testing =====" -ForegroundColor Cyan
Write-Host ""

# Base URL
$baseUrl = "http://localhost:3000"

# Test 1: Health Check
Write-Host "1. Testing Health Check..." -ForegroundColor Yellow
try {
    $health = Invoke-RestMethod -Uri "$baseUrl/api/health" -Method Get
    Write-Host "✓ Health check passed" -ForegroundColor Green
    Write-Host "  Server: $($health.server.running), DB: $($health.database.connected)" -ForegroundColor Gray
} catch {
    Write-Host "✗ Health check failed: $_" -ForegroundColor Red
}
Write-Host ""

# Test 2: Create Task
Write-Host "2. Creating new task..." -ForegroundColor Yellow
try {
    $newTask = @{
        title = "Test Task"
        description = "This is a test task"
        status = "todo"
        due_date = "2026-08-01"
    } | ConvertTo-Json
    
    $created = Invoke-RestMethod -Uri "$baseUrl/api/tasks" -Method Post -Body $newTask -ContentType "application/json"
    Write-Host "✓ Task created successfully (ID: $($created.data.id))" -ForegroundColor Green
    $taskId = $created.data.id
} catch {
    Write-Host "✗ Create task failed: $_" -ForegroundColor Red
}
Write-Host ""

# Test 3: Get All Tasks
Write-Host "3. Getting all tasks..." -ForegroundColor Yellow
try {
    $allTasks = Invoke-RestMethod -Uri "$baseUrl/api/tasks" -Method Get
    Write-Host "✓ Retrieved $($allTasks.count) tasks" -ForegroundColor Green
} catch {
    Write-Host "✗ Get all tasks failed: $_" -ForegroundColor Red
}
Write-Host ""

# Test 4: Get Task by ID
if ($taskId) {
    Write-Host "4. Getting task by ID ($taskId)..." -ForegroundColor Yellow
    try {
        $task = Invoke-RestMethod -Uri "$baseUrl/api/tasks/$taskId" -Method Get
        Write-Host "✓ Task retrieved: $($task.data.title)" -ForegroundColor Green
    } catch {
        Write-Host "✗ Get task by ID failed: $_" -ForegroundColor Red
    }
    Write-Host ""
}

# Test 5: Update Task
if ($taskId) {
    Write-Host "5. Updating task..." -ForegroundColor Yellow
    try {
        $updateData = @{
            status = "in-progress"
            description = "Updated description"
        } | ConvertTo-Json
        
        $updated = Invoke-RestMethod -Uri "$baseUrl/api/tasks/$taskId" -Method Put -Body $updateData -ContentType "application/json"
        Write-Host "✓ Task updated: Status = $($updated.data.status)" -ForegroundColor Green
    } catch {
        Write-Host "✗ Update task failed: $_" -ForegroundColor Red
    }
    Write-Host ""
}

# Test 6: Delete Task
if ($taskId) {
    Write-Host "6. Deleting task..." -ForegroundColor Yellow
    try {
        $deleted = Invoke-RestMethod -Uri "$baseUrl/api/tasks/$taskId" -Method Delete
        Write-Host "✓ Task deleted: $($deleted.data.title)" -ForegroundColor Green
    } catch {
        Write-Host "✗ Delete task failed: $_" -ForegroundColor Red
    }
    Write-Host ""
}

Write-Host "===== Testing Complete =====" -ForegroundColor Cyan

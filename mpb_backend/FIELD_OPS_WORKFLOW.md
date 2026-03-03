# FieldOps API Workflow

This document outlines the standard API workflow for a field worker using the mobile application, including both online and offline scenarios.

> ####  Assumptions
> *   **API Base Path:** All endpoints are prefixed with `/api/field-ops`.
> *   **Storage:** The backend uses in-memory mock data for `jobs`, `workers`, etc.
> *   **IDs:** `workerId` and `jobId` are numeric.

---

## 1. Worker Opens App (Initial Load)

### 1.1 Fetch Assigned Jobs
The first call the app makes to understand what work needs to be done.

*   **Purpose:** "What jobs are assigned to me?"
*   **Request:**
    ```http
    GET /api/field-ops/jobs/assigned/1
    ```
*   **Server Logic:** Filters the `jobs` array where `assigned_worker_ids` includes the worker's ID.
*   **Response:**
    ```json
    [
      {
        "job_id": 101,
        "status": "PENDING",
        "priority": "HIGH",
        "location": {},
        "fault_details": {}
      },
      {
        "job_id": 102,
        "status": "IN_PROGRESS",
        "priority": "MEDIUM",
        "location": {},
        "fault_details": {}
      }
    ]
    ```

---

## 2. Worker Checks Job Context (Optional)

### 2.1 Who else is on this job?
*   **Purpose:** To see the team members for a specific job.
*   **Request:**
    ```http
    GET /api/field-ops/jobs/101/team
    ```
*   **Response:** An array of worker IDs.
    ```json
    [1, 2]
    ```

### 2.2 Fetch Worker Details
*   **Purpose:** To get names and contact info for the worker IDs returned above.
*   **Request:**
    ```http
    GET /api/field-ops/workers?ids=1,2
    ```
*   **Response:** An array of full worker objects.

---

## 3. Worker Starts a Job (Online)

*   **Purpose:** To officially begin work and notify the system.
*   **Request:**
    ```http
    POST /api/field-ops/jobs/101/start
    ```
*   **Rules:** The API will reject the request if the job's current status is not `"PENDING"`.
*   **Effect:** The job's status is updated to `"IN_PROGRESS"`.

---

## 4. Worker Completes a Job (Online)

*   **Purpose:** To submit completion evidence for quality checking.
*   **Request:**
    ```http
    POST /api/field-ops/jobs/101/complete
    ```
*   **Body:**
    ```json
    {
      "notes": "Replaced damaged pipe.",
      "image_base64": "data:image/jpeg;base64,..."
    }
    ```
*   **Effect:** The job's status is updated to `"PENDING_QC"` and the evidence is saved.

---

## 5. Offline Workflow & Synchronization

This is the critical process for handling work done without an internet connection.

### 5.1 Storing Updates Locally
While offline, the app **does not** call the API. It queues all actions locally.

*   **Example Local Queue:**
    ```json
    [
      {
        "local_id": "u1",
        "job_id": 102,
        "action": "UPDATE_STATUS",
        "payload": { "status": "IN_PROGRESS" }
      },
      {
        "local_id": "u2",
        "job_id": 102,
        "action": "COMPLETE_JOB",
        "payload": { "status": "PENDING_QC" }
      }
    ]
    ```

### 5.2 Syncing When Back Online
When connectivity is restored, the app sends the entire queue to the `/sync` endpoint.

*   **Purpose:** To replay all offline actions to the server.
*   **Request:**
    ```http
    POST /api/field-ops/sync
    ```
*   **Body:**
    ```json
    {
      "worker_id": 1,
      "updates": [
        {
          "local_id": "u1",
          "job_id": 102,
          "action": "UPDATE_STATUS",
          "payload": { "status": "IN_PROGRESS" }
        },
        {
          "local_id": "u2",
          "job_id": 102,
          "action": "COMPLETE_JOB",
          "payload": { "status": "PENDING_QC" }
        }
      ]
    }
    ```
*   **Server Logic:** The server iterates through the `updates` array and validates each one (Job exists? Action valid? Status valid?). It applies valid updates and rejects invalid ones.
*   **Response:** The server reports which updates succeeded and which failed.
    ```json
    {
      "success": true,
      "processed_ids": ["u1", "u2"],
      "failed_ids": []
    }
    ```
*   **Client-Side Logic:** The app should use this response to clear successfully processed updates from its local queue and decide whether to retry or discard the failed ones.

---

## 6. Other Actions

### 6.1 Update Worker Availability
*   **Request:**
    ```http
    PUT /api/field-ops/workers/1/status
    ```
*   **Body:**
    ```json
    { "status": "FREE" }
    ```

### 6.2 Receive Notifications
*   **Request:**
    ```http
    GET /api/field-ops/workers/1/notifications
    ```

---

## The Core Loop

```mermaid
graph TD
    A[Open App] --> B{GET Assigned Jobs};
    B --> C{Start Job (Online)};
    C --> D[Work];
    D --> E{Complete Job};
    E -- Online --> F(Wait for Next Job);
    E -- Offline --> G[Store Updates Locally];
    G --> H{Back Online?};
    H -- Yes --> I{POST /sync};
    I --> F;
    H -- No --> G;
```

### Summary
The workflow is **fetch → act → record → sync**, with `/sync` acting as the single, authoritative channel for replaying offline job updates.

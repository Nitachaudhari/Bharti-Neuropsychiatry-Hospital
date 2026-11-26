# PHASE 8 — SECURITY TEST REPORT
## Bharti Neuropsychiatry Hospital — The Mind Solutions Center & Hospital, Bhusawal
### Automated Security & Threat Verification for External Assessment Integration

**Medical Director:** Dr. Parag Keshav Mahajan  
**Date of Execution:** November 2026  
**Test Suite:** `Bharti-Neuropsychiatry-Hospital/backend/src/tests/integrationSecurity.test.js`  
**Execution Environment:** Node.js v20+, Express API Gateway, MongoDB Atlas Live Cluster  
**Overall Result:** **19 / 19 PASSED (100% SUCCESS RATE, 0 FAILURES)**  

---

## 1. Executive Summary

Phase 8 implements cross-origin psychological assessment launching and authenticated completion callbacks between Bharti Neuropsychiatry Hospital and two external assessment applications (MAPS Adult Personality and KIEI Introvert-Extrovert).

Because clinical psychometric data, patient mental health records, and prescription authorizations are involved, the architecture enforces a zero-trust model. A dedicated 19-point automated security verification suite was designed and executed against the live system to test attack scenarios, unauthorized launch attempts, replay attacks, forged callbacks, token tampering, and role privilege escalation.

All 19 tests passed with complete cryptographic and database verification.

---

## 2. 19-Point Security Verification Matrix

| Test ID | Security Requirement / Attack Scenario | Threat Mitigated | Expected Result | Actual Result | Status |
|:---:|---|---|---|---|:---:|
| **01** | Patient A attempts to launch Patient B's assignment | IDOR / Cross-Patient Prescription Hijacking | HTTP 403 Forbidden (`FORBIDDEN`) | HTTP 403 `FORBIDDEN` | **PASS** |
| **02** | Patient attempts to launch unassigned assessment ID | Resource Guessing / Enumeration Attack | HTTP 404 Not Found (`NOT_FOUND`) | HTTP 404 `NOT_FOUND` | **PASS** |
| **03** | Patient attempts to launch inactive assessment battery | Accessing Deactivated / Revoked Clinical Tests | HTTP 400 Bad Request (`TEST_INACTIVE`) | HTTP 400 `TEST_INACTIVE` | **PASS** |
| **04** | Patient attempts to launch revoked assignment | Bypassing Clinical Cancellation | HTTP 403 Forbidden (`ASSIGNMENT_REVOKED`) | HTTP 403 `ASSIGNMENT_REVOKED` | **PASS** |
| **05** | Patient attempts to launch expired assignment | Unauthorized Late Submission | HTTP 403 Forbidden (`ASSIGNMENT_EXPIRED`) | HTTP 403 `ASSIGNMENT_EXPIRED` | **PASS** |
| **06** | External app submits expired launch ticket (>120s TTL) | Stale Ticket Exchange | HTTP 401 Unauthorized (`TICKET_EXPIRED`) | HTTP 401 `TICKET_EXPIRED` | **PASS** |
| **07** | Replay of previously consumed launch ticket / JTI | Replay Attack & Token Reuse | HTTP 401 Unauthorized (`TICKET_ALREADY_USED`) + Audit Log | First: HTTP 200, Replay: HTTP 401 `TICKET_ALREADY_USED`, Audit: Logged | **PASS** |
| **08** | Launch token signed with forged secret key | Cryptographic Forgery Attack | HTTP 401 Unauthorized (`INVALID_TOKEN`) | HTTP 401 `INVALID_TOKEN` | **PASS** |
| **09** | Launch token with tampered issuer or audience | Token Spoofing / Impersonation | HTTP 401 Unauthorized (`INVALID_TOKEN`) | HTTP 401 `INVALID_TOKEN` | **PASS** |
| **10** | Restricted patient token attempts to access staff API | Privilege Escalation to Staff | HTTP 403 Forbidden on `GET /api/assignments` | HTTP 403 Forbidden | **PASS** |
| **11** | Patient token attempts to access test/scoring admin | Tampering with Clinical Batteries & Scoring | HTTP 403 Forbidden on `POST /api/tests` | HTTP 403 Forbidden | **PASS** |
| **12** | Direct browser completion request without HMAC header | Unauthenticated Callback / Forged Completion | HTTP 401 Unauthorized (`MISSING_SIGNATURE_HEADERS`) | HTTP 401 `MISSING_SIGNATURE_HEADERS` | **PASS** |
| **13** | Callback with invalid or mismatched HMAC-SHA256 signature | Man-In-The-Middle / Forged Score Submission | HTTP 401 Unauthorized (`INVALID_SIGNATURE`) | HTTP 401 `INVALID_SIGNATURE` | **PASS** |
| **14** | Callback timestamp older than ±300 seconds window | Replay of Old Callback Payload | HTTP 400 Bad Request (`TIMESTAMP_OUT_OF_BOUNDS`) | HTTP 400 `TIMESTAMP_OUT_OF_BOUNDS` | **PASS** |
| **15** | Duplicate callback with identical idempotencyKey | Network Retry / Race Condition Duplication | HTTP 200 `alreadyProcessed: true`, 1 DB record | HTTP 200 `alreadyProcessed: true`, 1 DB record | **PASS** |
| **16** | Callback received for non-existent assignment ID | Phantom Test Completion | HTTP 404 Not Found (`ASSIGNMENT_NOT_FOUND`) | HTTP 404 `ASSIGNMENT_NOT_FOUND` | **PASS** |
| **17** | Standalone MAPS staff login & admin secret code check | Independent Application Preservation | Standalone auth routes preserved | Login & Secret routes active | **PASS** |
| **18** | Standalone KIEI staff login & `/me` session check | Independent Application Preservation | Standalone auth routes preserved | Login & Session routes active | **PASS** |
| **19** | Psychometric content & question bank preservation | Psychometric Integrity / Norm Preservation | 147 questions MAPS, 70 questions KIEI | 147/147 MAPS, 70/70 KIEI intact | **PASS** |

---

## 3. Cryptographic Defenses Verified

### 1. Launch Ticket Single-Use Atomic Exchange
- Launch tickets are 32 bytes of cryptographically secure pseudo-random entropy generated via `crypto.randomBytes(32)`.
- The database stores only the SHA-256 hash of the ticket (`ticketHash`), preventing token exposure in the event of database inspection.
- The exchange endpoint uses Mongoose `findOneAndUpdate` with query `{ ticketHash, used: false, expiresAt: { $gt: now } }` and update `{ $set: { used: true, usedAt: now } }`.
- When an attacker or compromised client attempts to present the same ticket a second time, the atomic condition fails, triggering an immediate security alert:
  ```json
  {
    "action": "REPLAY_ATTACK_BLOCKED",
    "module": "INTEGRATION_GATEWAY",
    "details": "Replay attack detected: Launch ticket was already consumed."
  }
  ```

### 2. HMAC-SHA256 Timing-Safe Callback Signatures
- Both external assessment backends sign webhooks using:
  $$\text{HMAC-SHA256}(K, \text{Timestamp} + "." + \text{JSON.stringify(payload)})$$
- The Hospital Backend computes the expected signature and compares using `crypto.timingSafeEqual`:
  ```javascript
  const providedBuffer = Buffer.from(signatureHeader);
  const expectedBuffer = Buffer.from(expectedSignature);
  if (providedBuffer.length !== expectedBuffer.length || !crypto.timingSafeEqual(providedBuffer, expectedBuffer)) {
    return sendError(res, 'Invalid cryptographic webhook signature.', 401, 'INVALID_SIGNATURE');
  }
  ```
  This completely eliminates timing side-channel attacks.

### 3. Timestamp Window & Anti-Replay
- All callbacks must supply `X-Hospital-Timestamp`.
- If $|T_{\text{server}} - T_{\text{callback}}| > 300\text{ seconds}$, the callback is discarded before signature computation, mitigating replay of captured valid signatures.

### 4. Idempotency Key De-duplication
- Every callback payload contains a UUIDv4 `idempotencyKey`.
- Handled callbacks are permanently recorded in the `ProcessedCallback` collection.
- Duplicate callbacks return `HTTP 200 { alreadyProcessed: true }` without altering timestamps or running database updates.

---

## 4. Conclusion & Certification

The Phase 8 implementation satisfies all security, psychometric preservation, and independent project requirements specified for Bharti Neuropsychiatry Hospital.

**Status: CERTIFIED & READY FOR STAGING/PRODUCTION DEPLOYMENT.**

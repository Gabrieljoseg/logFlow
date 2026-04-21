# Security Specification - LogiFlow Pro

## 1. Data Invariants
- A User must have a valid role (`admin`, `driver`, `client`).
- A User cannot change their own role (only Admins can).
- A Delivery must have a unique `hexId` and valid coordinates.
- A Delivery's `status` can only be `in_transit` or `delivered`.
- Background simulation (server.ts) must be able to update deliveries without an auth context.

## 2. The "Dirty Dozen" Payloads (Attack Vectors)

### Identity & RBAC Attacks
1. `{"role": "admin"}` sent to `/users/{my_uid}` by a non-admin. (Privilege Escalation)
2. `{"email": "admin@logiflow.com"}` sent to `/users/{other_uid}`. (Identity Spoofing)
3. Reading `/users/{other_uid}` by a standard user. (PII Leak)

### Integrity & Resource Attacks
4. `{"hexId": "X".repeat(2000)}` sent to `/deliveries`. (Resource Exhaustion)
5. `{"currentPos": {"lat": "JUNK"}}` sent to `/deliveries`. (Type Poisoning)
6. `{"status": "unknown"}` sent to `/deliveries`. (State Shortcutting)

### Simulation & Orphan Attacks
7. Deleting `/deliveries/{id}` by a non-admin. (Data Destabilization)
8. Modifying `createdAt` during an update. (Audit Trail Tempering)
9. Creating a delivery with a missing `productName`. (Schema Poisoning)

### Query & Context Attacks
10. Listing all users without a filter. (PII Scraping)
11. Updating a delivery you don't own (if owner logic applied). (Unauthorized Write)
12. Injecting malicious scripts into `streetName`. (XSS Risk)

## 3. Test Runner
(Tests would be implemented in firestore.rules.test.ts)

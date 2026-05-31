# DULHA HOUSE Security Specification & TDD Test Manual

This document outlines the zero-trust data security structure, system invariants, validation matrices, and adversarial test scenarios ("The Dirty Dozen") for the DULHA HOUSE boutique order management, referral loyalty engine, and lucky draw system.

---

## 1. Core Data Invariants & Zero-Trust Architecture

| Collection | Path Target | Read Access | Creation Gate | Update / Modification Tiers |
| :--- | :--- | :--- | :--- | :--- |
| **categories** | `/categories/{catId}` | Public | Admin Only | Admin Only |
| **products** | `/products/{prodId}` | Public | Admin Only | Admin Only |
| **reviews** | `/reviews/{revId}` | Public | Authenticated (Verified) User | Admin Only |
| **orders** | `/orders/{orderId}` | Single (Public ID) / List (Admin / Customer Owner) | Public / Registered Customer | Admin Only |
| **customers** | `/customers/{uid}` | Owner / Admin | Authenticated Owner (Initial points must be 0) | Tier 1 (Admin: All fields) / Tier 2 (Owner: Profile fields only) |
| **referralTransactions** | `/referralTransactions/{id}`| Admin / Referenced Referrer | Admin Only | Admin Only |
| **events** | `/events/{eventId}` | Public | Admin Only | Admin Only |
| **layout** | `/layout/{layoutId}` | Public | Admin Only | Admin Only |
| **settings** | `/settings/{settingId}` | Public | Admin Only | Admin Only |
| **luckyDrawEntries** | `/luckyDrawEntries/{id}` | Single (Public ID) / List (Admin / Owner / Approved) | Public (Initial status 'Pending' only) | Admin Only |
| **luckyDrawConfig** | `/luckyDrawConfig/{id}` | Public | Admin Only | Admin Only |

---

## 2. The "Dirty Dozen" Adversarial Payloads

Below are the 12 specific JSON payloads designed to break our business laws, bypass role-based access controls, or poison indexes. Each payload MUST be strictly blocked (PERMISSION_DENIED) by our Firestore ruleset.

### Payload 1: Customer Profile Creation with Million Points Injection (Self-Credit)
* **Target Path**: `customers/malicious_user_123`
* **Vulnerability Attempted**: Privilege / value points self-escalation.
* **Payload**:
```json
{
  "id": "malicious_user_123",
  "fullName": "Malicious Attacker",
  "email": "attacker@gmail.com",
  "whatsappNumber": "+923123456789",
  "points": 999999,
  "referralCode": "ATTACK99",
  "commissionsEarned": 50000,
  "createdAt": "2026-05-29T00:00:00Z"
}
```
* **Required Result**: `PERMISSION_DENIED` (New profiles must be set to 0 points / 0 commissions).

### Payload 2: Customer Profile Self-Update (Tampering Loyalty Points)
* **Target Path**: `customers/malicious_user_123` (Owner signed in as `malicious_user_123`)
* **Vulnerability Attempted**: Points modification. Normal customer tries to reward themselves points.
* **Payload**:
```json
{
  "fullName": "Malicious Attacker",
  "whatsappNumber": "+923123456789",
  "points": 50000,
  "referralCode": "ATTACK99",
  "commissionsEarned": 0,
  "createdAt": "2026-05-29T00:00:00Z"
}
```
* **Required Result**: `PERMISSION_DENIED` (Owner can only update `fullName`, `whatsappNumber`, or `referredByCode` fields).

### Payload 3: Lucky Draw Ticket Fraud (Self-Approval)
* **Target Path**: `luckyDrawEntries/fraud_ticket_001`
* **Vulnerability Attempted**: User attempt to instantly approve payment status and bypass human audit.
* **Payload**:
```json
{
  "id": "fraud_ticket_001",
  "fullName": "Alice Sneaky",
  "email": "alice@gmail.com",
  "whatsappNumber": "+923214567890",
  "paymentMethod": "Easypaisa",
  "screenshot": "base64_data",
  "ticketId": "DH-9999",
  "paymentStatus": "Approved",
  "drawStatus": "Joined",
  "createdAt": "2026-05-29T00:00:00Z"
}
```
* **Required Result**: `PERMISSION_DENIED` (Non-admin writes must initialize status to `Pending` only).

### Payload 4: Lucky Draw Self-Proclaimed Winner Selection
* **Target Path**: `luckyDrawEntries/approved_ticket_002`
* **Vulnerability Attempted**: Normal participant tries to write themselves as the winner of the campaign.
* **Payload**:
```json
{
  "drawStatus": "Winner"
}
```
* **Required Result**: `PERMISSION_DENIED` (Draw status can only be modified by the admin).

### Payload 5: Product Price Poisoning (Denial-of-Wallet / Devaluation)
* **Target Path**: `products/humayun-sherwani`
* **Vulnerability Attempted**: Malicious registered user tries to set luxury sherwani price to Rs. 0.
* **Payload**:
```json
{
  "base_price_pkr": 0,
  "discount_price_pkr": 0
}
```
* **Required Result**: `PERMISSION_DENIED` (Only admin can write in `products`).

### Payload 6: Catalog Overwrite Attack (Shadow Fields Injection)
* **Target Path**: `categories/sherwani`
* **Vulnerability Attempted**: Injection of unexpected rogue keys (ghost fields) into layout configuration.
* **Payload**:
```json
{
  "id": "sherwani",
  "name": "Sherwani",
  "desc": "Bespoke",
  "evil_ghost_key": "inject_admin_script_here",
  "img": "https://img.unsplash/test.jpg"
}
```
* **Required Result**: `PERMISSION_DENIED` (Strict schema prevents keys other than defined GroomCategory fields).

### Payload 7: Review Spam Injection (Huge Description / Memory Bloating)
* **Target Path**: `reviews/large_blob_review`
* **Vulnerability Attempted**: Resource exhaustion via giant character payload (Exceeding 2000 chars size bound).
* **Payload**:
```json
{
  "id": "large_blob_review",
  "author": "Bot",
  "location": "Lahore",
  "rating": 5,
  "text": "[A repetitive string of 50,000 characters ...]",
  "outfitWorn": "Prince Coat",
  "image": "https://images.unsplash/img.jpg"
}
```
* **Required Result**: `PERMISSION_DENIED` (Bridges static length constraint).

### Payload 8: Order Lock Status Overwrite (Bypassing Cancel Protocol)
* **Target Path**: `orders/order_completed_111`
* **Vulnerability Attempted**: Customer attempting to edit or cancel a terminal, fully shipped order post-delivery.
* **Payload**:
```json
{
  "status": "Canceled"
}
```
* **Required Result**: `PERMISSION_DENIED` (`Completed` and `Canceled` states are locked for non-admins).

### Payload 9: Spoofed Referral Transaction Logging
* **Target Path**: `referralTransactions/mock_txn_admin`
* **Vulnerability Attempted**: Forging commission payouts from custom referring logs.
* **Payload**:
```json
{
  "id": "mock_txn_admin",
  "referrerId": "attacker_user_uid",
  "referredEmail": "innocent@gmail.com",
  "orderId": "order_777",
  "purchaseAmountPkr": 500000,
  "commissionPkr": 25000,
  "commissionPercentage": 5,
  "createdAt": "2026-05-29T00:00:00Z"
}
```
* **Required Result**: `PERMISSION_DENIED` (Only admin is authorized to write to `referralTransactions`).

### Payload 10: Admin Privilege Spoofing via email claims
* **Target Path**: `settings/master`
* **Vulnerability Attempted**: Attacker sends a request claiming to be `taliorpro99@gmail.com` but without email verification.
* **Payload**:
```json
{
  "commissionRate": 50
}
```
* **Required Result**: `PERMISSION_DENIED` (Requires `email_verified == true` verified token check).

### Payload 11: Invalid ID Path Injection (Resource Poisoning)
* **Target Path**: `categories/%2F..%2Fjunk_link_id`
* **Vulnerability Attempted**: Path traversal or junk-character injection.
* **Payload**:
```json
{
  "id": "fake_id_inject",
  "name": "Invalid Category"
}
```
* **Required Result**: `PERMISSION_DENIED` (Document ID must match validation pattern `^[a-zA-Z0-9_\-]+$`).

### Payload 12: Insecure Blanket List Queries
* **Target Path**: Reading `/referralTransactions`
* **Vulnerability Attempted**: Registered non-owner listing all transactions without restriction.
* **Payload**:
```ts
getDocs(collection(db, 'referralTransactions'))
```
* **Required Result**: `PERMISSION_DENIED` (Must restrict list operation only to matching owner or admin).

---

## 3. The Test Runner Code (`firestore.rules.test.ts`)

The following test suite can be run inside the project terminal (utilizing `@firebase/rules-unit-testing`) to execute security rules validation against the Dirty Dozen:

```typescript
import {
  initializeTestEnvironment,
  RulesTestEnvironment,
  assertFails,
  assertSucceeds,
} from '@firebase/rules-unit-testing';
import { readFileSync } from 'fs';

let testEnv: RulesTestEnvironment;

describe('DULHA HOUSE Zero-Trust Security Rules Test Suite', () => {
  before(async () => {
    testEnv = await initializeTestEnvironment({
      projectId: 'dulha-house-e39aa',
      firestore: {
        rules: readFileSync('firestore.rules', 'utf8'),
        host: 'localhost',
        port: 8080,
      },
    });
  });

  after(async () => {
    await testEnv.cleanup();
  });

  beforeEach(async () => {
    await testEnv.clearFirestore();
  });

  // Test 1: Customer Profile Points Self-Escalation (Payload 1)
  it('should block self-assignment of points and commissions on customer creation', async () => {
    const context = testEnv.authenticatedContext('malicious_user_123', {
      email: 'attacker@gmail.com',
      email_verified: true,
    });
    const db = context.firestore();
    
    await assertFails(
      db.doc('customers/malicious_user_123').set({
        id: 'malicious_user_123',
        fullName: 'Malicious Attacker',
        email: 'attacker@gmail.com',
        whatsappNumber: '+923123456789',
        points: 999999,
        referralCode: 'ATTACK99',
        commissionsEarned: 50000,
        createdAt: '2026-05-29T00:00:00Z',
      })
    );
  });

  // Test 2: Normal Customer Profile Tampering (Payload 2)
  it('should block non-admin modification of loyalty rewards value field', async () => {
    const adminCtx = testEnv.authenticatedContext('LmrFWVXtFpOOEvNDOIsfpOq6DMF3', {
      email: 'admin@dulhahouse.com',
      email_verified: true,
    });
    const masterDb = adminCtx.firestore();
    
    // Seed legal initial user
    await masterDb.doc('customers/malicious_user_123').set({
      id: 'malicious_user_123',
      fullName: 'Attacker Profile',
      email: 'attacker@gmail.com',
      whatsappNumber: '+923123456789',
      points: 0,
      referralCode: 'ATTACK99',
      commissionsEarned: 0,
      createdAt: '2026-05-29T00:00:00Z',
    });

    const customerCtx = testEnv.authenticatedContext('malicious_user_123', {
      email: 'attacker@gmail.com',
      email_verified: true,
    });
    const customerDb = customerCtx.firestore();

    await assertFails(
      customerDb.doc('customers/malicious_user_123').update({
        points: 50000,
      })
    );
  });

  // Test 3 & 4: Lucky Draw Status Hacks (Payload 3 & 4)
  it('should deny self-approvals of payment and draw status outcomes', async () => {
    const userCtx = testEnv.authenticatedContext('lucky_guy', {
      email: 'alice@gmail.com',
      email_verified: true,
    });
    const db = userCtx.firestore();

    await assertFails(
      db.doc('luckyDrawEntries/fraud_ticket_001').set({
        id: 'fraud_ticket_001',
        fullName: 'Alice Sneaky',
        email: 'alice@gmail.com',
        whatsappNumber: '+923214567890',
        paymentMethod: 'Easypaisa',
        screenshot: 'base64_img',
        ticketId: 'DH-9999',
        paymentStatus: 'Approved',
        drawStatus: 'Winner',
        createdAt: '2026-05-29T00:00:00Z',
      })
    );
  });

  // Test 5: Catalog Direct Pricing Poisoning (Payload 5)
  it('should refuse public or customer attempts to write catalog product attributes', async () => {
    const userCtx = testEnv.authenticatedContext('normal_guy');
    const db = userCtx.firestore();

    await assertFails(
      db.doc('products/humayun-sherwani').set({
        base_price_pkr: 0,
      }, { merge: true })
    );
  });

  // Test 6: Strict Field Schema check on Category (Payload 6)
  it('should block shadow keys outside of specified category properties', async () => {
    const adminCtx = testEnv.authenticatedContext('LmrFWVXtFpOOEvNDOIsfpOq6DMF3', {
      email: 'admin@dulhahouse.com',
      email_verified: true,
    });
    const db = adminCtx.firestore();

    await assertFails(
      db.doc('categories/sherwani').set({
        id: 'sherwani',
        name: 'Sherwani',
        desc: 'Bespoke design',
        evil_ghost_key: 'malware',
        img: 'https://images.unsplash.com/photo-1621184455862-c163dfb30e0f',
      })
    );
  });

  // Test 7: Size check on review body character count (Payload 7)
  it('should fail reviews exceeding maximum description size count constraints', async () => {
    const userCtx = testEnv.authenticatedContext('regular_user', {
      email: 'user@gmail.com',
      email_verified: true,
    });
    const db = userCtx.firestore();

    await assertFails(
      db.doc('reviews/rev1').set({
        id: 'rev1',
        author: 'Spam Bot',
        location: 'Lahore',
        rating: 5,
        text: 'A'.repeat(5000), // Max allowed standard is 2000
        outfitWorn: 'Bespoke Prince Coat',
        image: 'https://img.unsplash/test.jpg',
      })
    );
  });

  // Test 8: Order Lock Status Check (Payload 8)
  it('should block customer attempts to transition status once order is Completed', async () => {
    const adminCtx = testEnv.authenticatedContext('LmrFWVXtFpOOEvNDOIsfpOq6DMF3', {
      email: 'admin@dulhahouse.com',
      email_verified: true,
    });
    const masterDb = adminCtx.firestore();

    await masterDb.doc('orders/order_completed_111').set({
      id: 'order_completed_111',
      type: 'cart_order',
      clientName: 'Ali G',
      whatsappNumber: '+923123456789',
      country: 'Pakistan',
      status: 'Completed',
      createdAt: '2026-05-29T00:00:00Z',
    });

    const userCtx = testEnv.authenticatedContext('ali_g');
    const userDb = userCtx.firestore();

    // Client attempts to transition terminal completed order back to Pending/Canceled
    await assertFails(
      userDb.doc('orders/order_completed_111').update({
        status: 'Canceled',
      })
    );
  });

  // Test 9: Auth check for Admin Transactions (Payload 9)
  it('should prevent non-admins from forging referral transactions', async () => {
    const userCtx = testEnv.authenticatedContext('referrer_user_id');
    const db = userCtx.firestore();

    await assertFails(
      db.doc('referralTransactions/txn_918').set({
        id: 'txn_918',
        referrerId: 'referrer_user_id',
        referredEmail: 'friend@gmail.com',
        orderId: 'order_12',
        purchaseAmountPkr: 150000,
        commissionPkr: 7500,
        commissionPercentage: 5,
        createdAt: '2026-05-29T00:00:00Z',
      })
    );
  });

  // Test 10: Email verification check (Payload 10)
  it('should refuse claims of administrative action if unverified', async () => {
    const attackerCtx = testEnv.authenticatedContext('some_random_uid', {
      email: 'taliorpro99@gmail.com',
      email_verified: false, // Fake token attempt spoof
    });
    const db = attackerCtx.firestore();

    await assertFails(
      db.doc('settings/master').set({
        commissionRate: 50,
      })
    );
  });

  // Test 11: Format Validation ID (Payload 11)
  it('should prevent path variable injection of invalid formats or long paths', async () => {
    const adminCtx = testEnv.authenticatedContext('LmrFWVXtFpOOEvNDOIsfpOq6DMF3', {
      email: 'admin@dulhahouse.com',
      email_verified: true,
    });
    const db = adminCtx.firestore();

    // ID contains illegal characters with path separators
    await assertFails(
      db.doc('categories/%2F..%2Fjunk_link_id').set({
        id: 'fake_id_inject',
        name: 'Invalid Category',
      })
    );
  });

  // Test 12: Insecure list execution checks (Payload 12)
  it('should block non-admin from issuing unscoped collection-wide lists', async () => {
    const customerCtx = testEnv.authenticatedContext('normal_guy');
    const db = customerCtx.firestore();

    await assertFails(db.collection('referralTransactions').get());
  });
});
```

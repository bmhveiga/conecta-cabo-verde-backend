# Trust fixes

Branch `feature/trust-fixes`. Not merged or deployed.

## Re-approval

New businesses still need approval. When the owner of an APPROVED business changes any of these, it returns to PENDING and leaves the directory, search and map until staff approve it:

- name, tagline, description, services, category or subcategory;
- website, Facebook, Instagram or LinkedIn;
- photos: adding, replacing or removing.

These stay live: opening hours, phone, WhatsApp, contact e-mail, address, island, municipality, map position and photo order. Photo changes made by staff do not trigger a review.

The owner is warned in the form and must confirm before saving. The server decides (`BusinessService.reviewedContent`); `changesNeedReview` in `frontend/lib/business.ts` only drives the warning, so keep both lists equal.

Mercado ads still publish immediately. An ad already linked to the business stays public and editable during the review, under the last approved name. Linked activities are hidden while the business is not approved, as before.

## Rejection and resubmission

The reason typed by staff is stored in `businesses.rejection_reason` and shown only to the owner and staff. The owner corrects the listing and chooses **Voltar a submeter** (`PUT /api/businesses/{id}/resubmit`, REJECTED only). Resubmitting or approving clears the reason; the audit log keeps reasons given in the administration area. Businesses rejected earlier show a message that no reason was recorded.

## Photos

JPEG and WebP orientation is applied to every upload that uses `ImageProcessor` (businesses, Mercado, activities, avatars, banner). Earlier photos were stored without the orientation and must be uploaded again.

## E-mails

New accounts store the address in lower case. Registration and login ignore capitals. Existing accounts are not rewritten. If older accounts differ only in capitals, each keeps working with its own password, and startup logs a warning with the account IDs. Staff must resolve these manually.

## Database

Back up the database and media together, then apply [013-trust-fixes.sql](migrations/013-trust-fixes.sql). It adds one nullable column and documents a read-only duplicate check. The demo adds the column at startup.

## Limitations

- During a review the whole business is hidden; there is no "keep the old version public" mode.
- Staff see the current content, not a comparison with the approved version.
- No e-mail or push notification is sent on rejection; the owner sees it in Área profissional.

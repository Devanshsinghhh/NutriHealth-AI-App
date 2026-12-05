# Security and privacy review

The current web app is static. It has no server credentials, database, SQL queries or remote profile API. Dynamic food and profile text is inserted with `textContent` and DOM construction. Optional saved plans use browser `localStorage`; exported JSON includes the profile and health selections. The selected health profile is not sent to an account service by this app.

Remaining risks: anyone with access to the same browser profile may read saved plans; downloaded JSON can be shared accidentally; imported dataset text should remain untrusted; name-based allergy screening cannot establish safety. A future backend needs consent, authentication, authorization, deletion, encryption, logging controls and threat modeling before accepting health data. No security audit or legal compliance claim has been completed.

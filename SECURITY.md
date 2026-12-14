# Security

This is an experimental browser-control component. Operate it only on systems and browser profiles you own or are authorized to control.

- The local relay and HTTP interface trust local processes. Loopback binding and basic Origin restrictions reduce exposure but do not authenticate local clients. Never forward these ports directly to the internet or LAN.
- The vendor remote URL/UUID grants browser access. Store it outside version control and rotate if disclosed. Use TLS for non-loopback remote connections.
- For multiple users, use separate isolated browser profiles and authenticated authorization boundaries. Request routing is not a multi-tenant security boundary.
- A lost response to a mutation does not prove the mutation failed. Verify the browser state before retrying.
- Use a disposable profile for tests; never test on live payments, account settings or sensitive forms.
- This project does not distribute the vendor extension or control its hosted relay.
- Report vulnerabilities privately through GitHub's private vulnerability reporting if enabled. Avoid posting credentials, browser data, or exploit details in public issues.


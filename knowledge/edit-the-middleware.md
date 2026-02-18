# How to add routes with specific access to the middleware

The middleware configuration can be found in the **auth.ts** file, but it is probably not necessary to edit it.
Instead, go in the **routes.ts** file where you'll find many arrays documented with ts-docs, you can add your route in the right place here.
_Notice_ : by default, all routes are protected by authentication.

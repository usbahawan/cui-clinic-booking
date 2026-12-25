# Rendering decisions

Usbah Saleem, FA23-BCS-143. Variant 3: clinic slot (A), appointment (B), 409 "Slot already taken".

| Page | Strategy | Reason |
|---|---|---|
| `/` | **SSG** (`dynamic = "error"`) | The text is the same for everyone and only changes when I deploy. `"error"` makes the build fail if someone adds dynamic code by mistake. |
| `/resources` | **SSR** (`dynamic = "force-dynamic"`, fetch with `no-store`) | The result depends on `?q=` and `?page=`, and students choose from this list, so "Available" must be correct on every visit. |
| `/resources/[id]` | **ISR** (`revalidate = 60`, `generateStaticParams`) | Title, doctor and room rarely change, so the page can come from the cache. Availability does change, so a booking also calls `revalidatePath` and the page is rebuilt straight away. If the API is down, visitors still get the last good copy. |
| `/dashboard` | **SSR** page with a **Client Component** inside | The server checks the session first. The bookings are private and need loading states, a form and an optimistic update, so TanStack Query handles them in the browser. |
| `/staff` | **SSR** (`dynamic = "force-dynamic"`) | Private data that staff act on. It is read again on every request and never cached. The buttons are a small Client Component. |
| `/login` | **SSG** page with a **Client Component** form | The page is the same for everyone. Only the form needs state. |
| `/forbidden` and 404 | **SSG** | Fixed text. |

The build output in [evidence/build.txt](evidence/build.txt) shows the same result: `○` static, `●` static with `Revalidate 1m`, `ƒ` dynamic.

## Other decisions

- **The session is not read in the layout.** Doing that on the server would make every page dynamic and I would lose SSG and ISR. The navigation bar reads it in a small Client Component instead.
- **The browser never gets the access token.** It stays in the encrypted NextAuth cookie. The browser calls my Route Handlers and they add the token. The session has only the name, id and role.
- **The role is checked three times:** in the middleware, again in the Route Handler or Server Component that reads staff data, and in the API. Skipping the middleware does not give access to anything.
- **Taken slots can still be chosen in the form.** They are marked "(taken)", but the API decides, because another student can take a slot while the form is open. The form shows the API's 409 message.
- **The middleware uses the Node.js runtime,** because pino does not run on the Edge runtime.
- **The unit test for 409** holds the API answer back, checks that the booking is already in the list, then returns 409 and checks that it is gone.

## Known limit

The API keeps its data in memory, as in my midterm. When Vercel restarts it after a quiet period, bookings go back to the starting data. A real clinic would need a database, and only `booking-api/store.js` would have to change.

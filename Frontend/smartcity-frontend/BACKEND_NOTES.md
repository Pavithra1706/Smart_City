# Backend notes (found while reading SmartCity_Plus-1)

The frontend works against the backend as it is. These points are worth fixing; the first two matter most.

## 1. `@PreAuthorize` is not being enforced (security)

`AppConfig` has no `@EnableMethodSecurity`, so every `@PreAuthorize("hasRole('ADMIN')")` etc. is ignored.
Any signed-in user (for example a citizen) can currently call the admin endpoints directly. Fix:

```java
@Configuration
@EnableMethodSecurity          // add this
public class AppConfig { ... }
```

The frontend already hides screens by role, but the server must enforce it.
After enabling it, do fix 2 and 3 below, otherwise managers lose access to the officer list.

## 2. Managers cannot list officers

`GET /smartcity/officer/all` is `ADMIN` only, but a manager needs the officers of their department to assign a
complaint. In `OfficerController.getAllOfficers`:

```java
@PreAuthorize("hasAnyRole('ADMIN','DEPARTMENT_MANAGER')")
```

If you skip this, the frontend falls back to asking the manager to type the officer's user ID.

## 3. The signed-in user does not carry a department

`UserDto` has no department, so the frontend cannot tell which department a manager belongs to.
Add to `UserDto`:

```java
private Integer departmentId;
private String departmentName;
```

and in `UserServiceImple` (both `signIn` and `getUserProfile`) after `mapper.map(user, UserDto.class)`:

```java
if (user.getDepartment() != null) {
    userDto.setDepartmentId(user.getDepartment().getDepartmentId());
    userDto.setDepartmentName(user.getDepartment().getDepartmentName());
}
```

With this, the assign dialog pre-selects and locks the manager's own department. Without it the manager picks
the department by hand (the server still rejects any department that is not theirs).

## 4. Secrets are committed in the source

`application.properties` contains the Gmail app password and database password, and `AppProperties.java`
contains the Cloudinary API key and secret (the JWT signing key is also hard-coded in `JwtUtil`).
Rotate them and load them from environment variables, especially before sharing the project or pushing it to Git.

## 5. Smaller things

- Tokens never expire (`JwtUtil` sets no expiry). Add `.setExpiration(...)`; the frontend already signs out on a 401.
- An invalid token throws `UserException` inside the JWT filter, which `GlobalExceptionHandler` cannot catch, so the client sees a generic error instead of a clean 401. Catch it in the filter and call `response.sendError(401)`.
- `ComplaintDto` has no department or assigned officer. Adding them would let the detail page show who is handling a complaint.
- Bean-validation failures return Spring's default 400 body (no `message`); the frontend shows a generic message for them, but the Formik rules catch these before the request is sent.

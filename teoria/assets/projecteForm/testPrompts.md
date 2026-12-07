# Test prompts

Write one text per request. The form is filled with two function calls: `get_student_by_name` and `fill_incident_form`.

## The form is filled

```text
Marc arrived 20 minutes late today and did not bring his laptop.
Yesterday Julia was disrespectful to a classmate during the workshop. It is a serious matter.
Aina missed class last Friday without any justification.
Pol forgot his material again on 2026-12-03, second time this week.
```

After each text, press **Add to list** to save the incident and start the next one.

## The model saves the incident

With the form filled, ask for it:

```text
Add to list
```

Or fill and save with a single request (three function calls):

```text
Yesterday Julia was disrespectful to a classmate. It is serious. Add it to the list.
```

With an empty form, `Add to list` saves nothing and the model asks for the incident.

## One field is corrected

Send these after one of the texts above:

```text
Change the severity to high.
Clear the form.
```

## The server rejects the call

```text
Marc will be absent tomorrow.
Laura talked during the whole exam today.
```

The first one has a date in the future; the second one names a student that does not exist. The function returns an error, the page shows it, and the model explains what is wrong.

## No function is called

```text
Someone broke a window.
What is the weather like?
```

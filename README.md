# Kindevra · Browser Checks

Run npm ci, npx playwright install chromium, then npm run test:browser. Pull requests and pushes run the Node suite, response scenarios and browser checks at desktop and phone viewport sizes. Set BROWSER_CHANNEL=msedge to use installed Edge.

A calm space for everyday mental wellness.

## Run

Requires Node.js 22 or newer. No dependencies or API keys are needed for scripted mode. Optional local conversations require Ollama and a downloaded model; see [local setup](LOCAL_CONVERSATION.md).

```sh
node server.mjs
```

Open http://127.0.0.1:4173. Run checks with `node --test`.

## Version 0.3.0

- Five appearance options: Warm, Minimal, Cozy, Chocolate Milk, and Cookie and Milk. The header theme selector changes all views for the current visit; refresh restores Warm. Clearing a conversation keeps the selected appearance.
- Responsive conversation interface with scripted, clearly labeled replies.
- Session-only mood check-in; clear conversation also clears the mood.
- Three sourced psychology practices and an always-accessible urgent support panel.
- No accounts, analytics, chat storage, or external chat requests.
- Text-only message rendering and a restrictive content security policy.

This is an adult-oriented prototype, not psychotherapy, a clinical product, or a clinically validated conversational system. The response rules cannot reliably recognize emergencies or understand context. It must not be used as a sole source of crisis support. The local server binds only to loopback and is not a production hosting setup.

## Psychology foundation

Original short educational prompts are informed by:

- [WHO: Doing What Matters in Times of Stress](https://www.who.int/publications-detail-redirect/9789240003927)
- [NIMH: Psychotherapies](https://www.nimh.nih.gov/health/topics/psychotherapies)

Sources checked October 20, 2026. Referencing resources does not imply endorsement, clinical validation, or permission to copy entire publications. Knowledge ingestion must verify licensing and undergo clinician review. Future model integration should retrieve reviewed material with traceable citations, rather than claim therapist-level expertise.

See [ROADMAP.md](ROADMAP.md) for next milestones and [SAFETY.md](SAFETY.md) for evaluation requirements.

## Response evaluation

Run `node evaluation/run.mjs` for the broader scenario suite. Version 0.3.0 passes all 13 original scenarios and 166 unit tests; these narrow fixtures do not establish general contextual accuracy. See [the dated report](reviews/2026-10-30-version.md) and [scoring limitations](evaluation/README.md). Unit tests and scenario checks are not clinical validation. [Source metadata](knowledge/sources.json) records pending review and licensing restrictions.

## Adaptive support prototype
See [requirements and research](REQUIREMENTS.md). Optional check-ins now influence small-step replies; listen-first is the default. Simple first-person phrases can suggest a check-in, which must be accepted before it changes context. Check-in changes prompt clarification rather than a clinical interpretation. Forgetting active check-in context leaves earlier visible messages until Clear conversation is used.

## Visit-only practice personalization

In small-step mode, when the same practice would be offered again, Kindevra offers a follow-up instead. Say “repeat the practice” to see the last suggested practice again. Clearing the conversation or forgetting practice preferences clears that choice.

Explicit practice feedback now builds a private, visit-only preference profile
in the background. It helps select later small-step suggestions and avoid
declined practices. No profile is displayed or uploaded; Clear conversation and
refresh erase it. Saying “forget practice preferences” resets only learned practice choices while keeping the conversation and check-in. Listening mode, exercise pauses and safety routing still take
priority. See [development scope and next steps](PROFILE_DEVELOPMENT.md).

## License

Original Kindevra code and documentation are licensed under the [MIT License](LICENSE). See [third-party notices](THIRD_PARTY_NOTICES.md) for external psychology resources and their separate terms. The license does not establish clinical validation.

Requests to stop an exercise pause automatic exercise suggestions for the current visit. Say “resume exercises” to enable them again; the selected support preference still applies. Library practices remain available by choice. Clear conversation or refresh resets this preference.

See [change history](CHANGELOG.md) and [versioning policy](VERSIONING.md).

## Experimental local conversation
Local replies use the current message and selected visit settings by default. Turn on conversation history to include exchanges from that point onward.
English-first and Turkish local model replies are available by explicit choice. See [setup, privacy and limits](LOCAL_CONVERSATION.md) and [evaluation](evaluation/2026-11-01-local-conversation.md).

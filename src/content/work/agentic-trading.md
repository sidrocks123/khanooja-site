---
title: Agentic trading on StratX
summary: A natural-language layer for placing multi-leg option strategies, built 0-to-1 in five and a half weeks.
decision: Why the intent parser deliberately does not use the model.
measure: p95 4.3s to 1.8s
order: 1
---

## The platform, and what it still asked of you

StratX is Motilal Oswal's in-house algorithmic F&O trading platform: a marketplace of exchange-approved, back-tested derivative strategies alongside a no-code builder and a Python builder for people who want to write their own.

It automates execution well. What it does not automate is knowing what you want. A trader arriving at StratX still has to translate an intention into the platform's vocabulary, and that translation is where most people stop. You either pick from a menu you do not fully understand, or you learn the builder, or you write Python. Three doors, each with a fee attached, and the fee is expertise.

I led product on the layer that removes the door. You say what you want in your own words, and the system places it.

We did not guess at scope. A survey of 3,400 participants set both what to build and what order to build it in, which is how the first release ended up covering 34 multi-leg strategies, limit and market orders, take-profit, stop-loss and trailing stop-loss, plus the tooling to read a position and square it off. Fifteen existing StratX APIs sat underneath it. The build ran 0-to-1 in five and a half weeks against a 24-week conventional estimate, using test-driven development with AI.

## Why the obvious build was the wrong one

The obvious build hands the whole sentence to a language model and asks it for a structured order.

It demos beautifully. I did not want it in production, and the reason is specific rather than general. A multi-leg option strategy is several orders that only make sense together. Get one leg wrong, wrong strike, wrong expiry, wrong direction, and you have not made a typo. You have taken a position the client did not ask for, in a live exchange session, and there is no undo. The exchange does not care that a model was confident.

This is the same shape of problem I worked on at Goldman Sachs, where the credit and fraud rules I implemented decided every Apple Card application. A system decides, a person is accountable for the decision, and the cost of a wrong output is real and not recoverable by apologising. When that is the shape, the question stops being "how well does it usually do" and becomes "what happens on the day it is wrong, and how would I know".

A model that is right 97% of the time is a good model and an unacceptable order router.

## Taking the parse off the model

So the intent parser does not use the model.

Understanding what the user asked for runs on deterministic natural language processing, schema validation and slot filling. The system extracts the strategy, the legs, the strikes, the expiry and the order type into a schema, validates them, and asks about anything missing rather than inferring it. If the input does not resolve to a complete, valid order, nothing is placed. The failure mode is a question, not a trade.

Getting there was unglamorous. Intent classification was developed against fifteen prompt variants per capability and sits at 95% on single-turn requests and 83% on multi-turn ones. The multi-turn number is the honest one to watch, and it is why the system asks rather than assumes when a conversation gets ambiguous.

The model still does the things a model is good at. Per-user retrieval on MongoDB and Redis gives the conversation memory of what someone actually holds. The layer runs native-audio voice in Hindi, English and Hinglish, which matters more than it sounds: the people this was built for do not narrate their trades in English. We started on AWS Bedrock with Nova Pro and moved to Gemini 2.5 Flash on GCP Vertex.

## What it bought

Taking the parse off the model was a correctness decision. It paid twice more anyway.

Latency at p95 went from 4.3 seconds to 1.8. Input token cost fell 62%. And the product stopped depending on a particular frontier model behaving a particular way, which meant swapping the provider underneath it became a migration rather than a rewrite.

That is the part I would defend hardest. The constraint that looked like it would cost us, refusing to let the model decide what the user meant, is the constraint that made the system fast, cheap and portable. It usually goes that way. Deciding what you will not let the software do is most of the design.

# Reference: the GEO snapshot in the pitch

How to run the snapshot is in the geo-snapshot skill. The file is `output/<client-slug>/geo.json`; `sheet.mjs` puts it on the **AI Visibility** tab, and Overview picks up the headline by itself.

The questions where the client scored 0% and a rival was named (`prompts`, lowest `coveragePct`) feed the challenges and the talking points. For the sites AI cites most, write what the client could do there in `summary.json` → `citations`.

## What the numbers mean
- **Visibility**: answers naming the brand ÷ all answers. A question Google shows no AI Overview for isn't an answer,
  and a failed call isn't either. `headline.failedAnswers` says how many failed.
- **Share of voice**: a brand's mentions ÷ all brand mentions, one per answer.
- **Coverage**: of the engines that answered a question, the share that name the client.
- Answers vary from one asking to the next, so this is a snapshot. With 30 questions on two engines, one answer is
  worth about 2 points.

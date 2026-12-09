# Workflow Hub

Workflow Hub is a local V1 of an AI training product. Learners choose work tasks, practise with fictional rental-property examples and leave with a prompt to adapt.

## Launch

Open `index.html` directly, or open a terminal in this folder and run:

```sh
python3 -m http.server 8765 --bind 127.0.0.1
```

Visit `http://127.0.0.1:8765`. Use the local server if your browser restricts clipboard access from local files. The prototype works offline and uses no dependencies, credentials or model API.

## Interview walkthrough

1. Select **Write or reply to a message** and **Turn notes into a checklist**. Show how the recommendations match the choices.
2. Open the guest reply lesson, read the facts and copy the prompt. **Learn the basics** shows the same idea from the start: it turns “Reply to this message” into a clear prompt.
3. In **Check the result**, read the sample AI draft, then select **You’re welcome to check in at noon.** Show the revised reply and explain what the learner has to verify.
4. Choose **Take the test** below the practice steps. The questions cover the topics you chose, and the test opens only after you’ve opened at least one lesson. Check the score and explanations.
5. Return to **Your lessons** and use **Edit choices** to show that the selections are retained. Choices are kept in `sessionStorage`, so they last while the tab stays open and reset in a new tab. On the picker, use **Next tip** to demo the Daily AI tip carousel.

## Edit the design and content

`styles.css` contains the palette, type, spacing and responsive layouts. Start with the variables at the top to change the colours. `lessons.js` contains the examples, prompts, review feedback, daily tips and test questions. Each test question lists the lessons it covers. `guest-reply.svg` illustrates the flagship lesson. `app.js` renders the flow and handles keyboard-friendly native controls, session selections and feedback.

# The morning timer

GitHub's own timer can start the Daily news late, or miss a morning. This adds a second timer on your Google account that tells GitHub to start at about 6:17 AM Sydney time. GitHub's timer stays on as a backup.

It also checks the news at about 7:30 AM. If today's news is missing or has a gap, it emails you what is missing and why, and asks GitHub to try once more. If all is well, it sends nothing.

It takes about ten minutes, on a computer.

## 1. Make the GitHub key

1. Open [the key form, partly filled in](https://github.com/settings/personal-access-tokens/new?name=Lull%20morning%20timer&description=Starts%20the%20Daily%20news%20workflow%20in%20woeman%2Flull&expires_in=366&actions=write).
2. Under **Repository access**, choose **Only select repositories**, then pick **woeman/lull**.
3. Under **Permissions**, check that **Actions** says **Read and write**. Add nothing else. GitHub may add read-only **Metadata** itself.
4. Press **Generate token** and copy it. GitHub shows it once.

Never paste the key into a chat, a file or the code. It goes in one place, in the next part.

## 2. Make the timer

1. Open [a new Apps Script project](https://script.google.com/create) and name it **Lull morning timer**.
2. Delete what is in the editor, paste in all of [Code.gs](../tools/morning-timer/Code.gs), and save.
3. Open **Project Settings** (the cog on the left). Under **Script Properties**, press **Add script property**.
4. Type `GITHUB_TOKEN` under **Property**, paste the key under **Value**, and press **Save script properties**.
5. Go back to the **Editor**, choose **setUp** beside **Run**, and press **Run**.
6. Google asks for permission to reach an outside service, to run when you are away, and to send email as you. It only ever emails you. It may warn that the app isn't verified, because the script is your own. Read it, and allow it if you are happy with it.
7. The log should say **All set**. If it shows an error, the error says what to fix.

`setUp` tests the key without starting the news or sending an email, so it costs nothing. It sets two timers: one starts the news, one checks it. You can run it again at any time, and it never makes extra ones.

## Good to know

- **The time:** Google starts it within about 15 minutes of 6:17, checks it within about 15 minutes of 7:30, and follows daylight saving.
- **The key:** it can only start and manage the workflows in Lull. It can't change Lull's files itself. It lasts a year, so make a new one before then and replace the value in Script Properties.
- **Sharing:** don't share the Apps Script project, because anyone who can edit it can read the key.
- **If it fails:** Apps Script's **Executions** page shows why.
- **The email:** it goes to the Google account that owns the script, and only on a morning with something missing. The extra try uses the same daily limits, so it can't run up more pictures or paid calls. If the news was only running late, the email may come and the news arrive soon after.
- **To stop it:** open **Triggers** (the clock on the left) and delete both timers. You can also [delete the key](https://github.com/settings/personal-access-tokens).

## Two starts on one morning

Only one Daily news run works at a time. A second start waits, then reads what the first one saved.

- A finished story, long read, lens, drawing or comic is not made again.
- Anything still missing is tried again, inside the same daily limits of 10 pictures and 30 paid lens calls.
- If something else lands on `main` during a run, today's save goes on top of it. If the same daily files changed, the run stops and overwrites nothing.

# Your first problem in five minutes

You start on the SkillPilot website and learn in your coach’s chat. This example takes you to your first linear algebra problem with Claude. You’ll need a Claude Pro account and must be at least 18. Prefer ChatGPT Desktop? [Here is what changes](#learn-with-chatgpt-desktop-beta).

[![Four cards show the four steps to your first problem. A paper plane flies from one to the next.](quickstart-film.en.webp) ▶ Watch the film · 60 sec](https://skillpilot.com/quickstart/en#video)

## 1. Start on the home page

Open [skillpilot.com](https://skillpilot.com/) and select **Learn now**. The first time, you accept the terms of use.

![The home page of SkillPilot. A ring marks the button Learn now.](quickstart-home.en.webp)

> **Already have a SkillPilot ID?** Enter it at the top of the next page and select **Continue learning**. If your course is already set up, you go straight to step 3.

## 2. Choose your course

Choose **Linear Algebra** and select **Continue**. That’s all you need to choose.

![The choice of courses. Linear Algebra is selected and marked with a ring.](quickstart-curriculum.en.webp)

> **Want to look around first?** You can [explore the learning map of the course](https://skillpilot.com/explorer/93009908-73e0-50ad-823b-4ba5ed0d465c?l=3bdc6a37-9468-50ab-aee4-0a6180db477b&map=1) without signing in.

> **Are you at a German secondary school?** Choose your subjects under **Gymnasium** instead, then your level and your state. The [German quickstart](https://skillpilot.com/quickstart/de) shows this path.

Now you get your **SkillPilot ID**. It is your key: you’ll need it to get back to your learning record. So keep it safe now: select **Save protected** to download it as a password-protected file, or copy it and put it somewhere safe right away, such as your password manager.

Select **Continue to the learning coach** to go on.

![The new SkillPilot ID, hidden in the picture. A ring marks the button Save protected.](quickstart-start.en.webp)

> **Secure or convenient?** **Secure** remembers your ID only in the open tab, **Convenient** also for your next visit. Use **Convenient** only on your own device, since anyone using that browser can open your learning record.

## 3. Set up your coach

You do this only once. Select the **Claude learning coach**, then **Set up plugin**. The setup guide opens in a new tab. Keep the SkillPilot learning setup open.

Is your coach already installed and connected? Then go straight to step 4.

![The choice of coaches with Claude, ChatGPT Desktop and Gemini. A ring marks the button Set up plugin.](quickstart-provider.en.webp)

There are four things to do in Claude:

1. **Open the marketplace menu.** Sign in to Claude in your browser and open **Settings → Plugins**. The **Open plugins in Claude** button on the SkillPilot setup page takes you there directly. From the **Add** menu at the top right, choose **Add marketplace → Add from a repository**.
2. **Enter the address.** Copy this address into the repository field, leave **Sync automatically** on and select **Sync**.

    `https://github.com/enpasos/skillpilot-claude-marketplace`

    ![The Claude Web dialog shows the repository field, automatic updates and the Sync button.](quickstart-claude-marketplace.en.webp)

    *Claude Web, September 13, 2026. The URL field also accepts the shorter repository name shown here.*

3. **Add the plugin.** Under **Discover**, find **SkillPilot Coach** from **skillpilot-claude-marketplace**. Compare the version with the one shown on the **SkillPilot plugins** page, then select **Add**. You should now see the coach enabled under **Your plugins**.
4. **Connect it.** In the installed plugin, open **Connectors → skillpilot**. If needed, select **Connect**, sign in and approve access. Once you see **Connected**, you’re ready to start learning.

    ![Under Connectors, Claude shows Connected next to skillpilot.](quickstart-claude-connector.en.webp)

    *Claude Web, September 13, 2026.*

> **This is the beta version.** When the plugin changes, Claude gets the new version through the marketplace automatically. The production version in Claude’s public directory is still in preparation.

> **Is the marketplace missing or out of date?** On the [SkillPilot setup page](https://skillpilot.com/plugins#claude-plugin), open the section **Alternative: Download and upload the plugin file** and download the current `.plugin` file. In Claude, select it under **Plugins → Add → Upload plugin**, then connect it as described above.

## 4. Solve your first problem

Go back to the SkillPilot learning setup and select **Start learning with Claude**. A new Claude chat opens with your start message filled in.

Claude may show a warning because the message came from another site. Review the text, then send it using the arrow at the bottom right. Keep the start message private.

![Claude opens with the SkillPilot start message in the composer. The send button is on the right.](quickstart-claude-start-message.en.webp)

*Claude Web, September 13, 2026. The session ID is hidden in the image.*

Your coach knows your course. After a short introduction, it gives you the first problem. In the example, **an arrow starts at the origin and goes 4 units right and 1 unit down**. What are its components?

Type your answer into the chat. If you get stuck, try asking **“Which number comes first?”** A wrong answer is no problem: the coach explains the slip and gives you another try. Once you can do it, the coach saves the goal and moves on to the next one. Flashcards and assessments happen in the chat too.

![Excerpt from a test session. The coach asks for the components of an arrow that goes 4 units right and 1 unit down. After a slip and a few more problems, the goal is saved.](quickstart-chat.en.webp)

> **Who picks the next goal?** With Autopilot on, SkillPilot picks it for you. With Autopilot off, you choose in the chat from the goals you’re ready for.

> **Time for a break?** Any time. If your session has expired when you return, start a new one with the same ID. Your saved progress carries over. To see it on the map, select **Open Cockpit → Learning map**.

## Learn with ChatGPT Desktop (beta)

Steps 1 and 2 stay the same. You set up the coach in the ChatGPT app for Windows. Your account must be able to add a Git marketplace there under **Plugins**.

1. **Add the marketplace.** In the Windows app, open **Plugins → Add → Add marketplace**. You can also reach the plugin browser from **Work**. Paste the GitHub address from the [installation guide](https://skillpilot.com/plugins#chatgpt-desktop) into **Source** and leave **Git ref** and **Sparse paths** blank.
2. **Install the coach.** When the marketplace offers **SkillPilot Coach** version **1.2.2** or later, install or update the coach, check the installed version and enable the coach. Follow the sign-in steps if ChatGPT asks to connect it. If the sign-in button is missing, [sign in through Windows PowerShell](../deploy/openai-personal-marketplace-release.md#windows-oauth-fallback).
3. **Start learning.** Select **ChatGPT Desktop** and **Start learning with ChatGPT** in SkillPilot. A new chat opens in the desktop app with the **SkillPilot Coach** chip and your start message already filled in. The chat must be set to **Codex** when you send (**Switch mode → Codex**). Select a local project and **This Computer**, and send the message. Keep it private.

If no chat opens, you find the start message in SkillPilot under **The chat does not open?**. You do not need a terminal to learn. Learning in Work is being tested separately.

Gemini is available for accounts set up for the controlled test. [Access requirements by provider](https://skillpilot.com/faq/coach-setup)

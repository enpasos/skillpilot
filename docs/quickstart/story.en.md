# From “Learn now” to your first problem

You start on the SkillPilot website and learn in your coach’s chat. This example takes you to your first linear algebra problem with Claude. You’ll need a Claude Pro account and must be at least 18.

[Watch the walkthrough](https://skillpilot.com/quickstart/en#video)

## 1. Start on the home page

Open [skillpilot.com](https://skillpilot.com/) and select **Learn now**. Read and accept the terms of use.

![The Learn now button on the home page opens the learning setup.](quickstart-home.en.webp)

Select **Create a new SkillPilot ID**. Your ID gives you access to your learning record. Select **Save SkillPilot ID securely** to download a password-protected copy. Already have an ID? Enter it or load your protected file.

![The ID field with options to create an ID or load a file and the Secure and Convenient browser settings.](quickstart-start.en.webp)

**Secure** remembers your ID only in the open tab. **Convenient** remembers it for your next visit. Use **Convenient** only on your own device, since anyone using that browser can open your learning record.

## 2. Choose what you want to learn

Select **Continue to step 2: Choose curriculum**. Under **Choose curriculum**, select **University & Higher Ed**. Then open the list and choose **Linear Algebra · aligned with MIT 18.06 (MIT OpenCourseWare)**.

That’s all the course needs. Your personal curriculum is set up, and your choice is saved for your next visit with the same ID.

![University and Higher Ed is selected, the list shows Linear Algebra, and step 3 says that the personal curriculum is configured.](quickstart-curriculum.en.webp)

Want to look around first? You can [explore the learning map of the course](https://skillpilot.com/explorer/93009908-73e0-50ad-823b-4ba5ed0d465c?l=3bdc6a37-9468-50ab-aee4-0a6180db477b&map=1) without signing in.

*Learning for a German secondary school? Choose **School** and **Gymnasium (DE)** instead, then set your state and subjects. The [German quickstart](https://skillpilot.com/quickstart/de) shows this path.*

## 3. Install the coach in Claude once

Under **Let’s go**, select **Claude learning coach**, then **Set up plugin**. The setup guide opens in a new tab. Keep the SkillPilot learning setup open. If your coach is already installed and connected, go straight to step 4.

![The coach selector showing Claude, ChatGPT Desktop and Gemini.](quickstart-provider.en.webp)

You install the **beta version** through the SkillPilot Marketplace. When the plugin changes, Claude gets the new version there automatically. The production version in Claude’s public directory is still in preparation.

1. **Open the marketplace menu.** Sign in to Claude in your browser and open **Settings → Plugins**. The **Open plugins in Claude** button on the SkillPilot setup page takes you there directly. From the **Add** menu at the top right, choose **Add marketplace → Add from a repository**.
2. **Enter the address.** Copy this address into the repository field, leave **Sync automatically** on and select **Sync**.

    `https://github.com/enpasos/skillpilot-claude-marketplace`

    *Claude Web, September 13, 2026. The URL field also accepts the shorter repository name shown here.*

    ![The Claude Web dialog shows the repository field, automatic updates and the Sync button.](quickstart-claude-marketplace.en.webp)

3. **Add the plugin.** Under **Discover**, find **SkillPilot Coach** from **skillpilot-claude-marketplace**. Compare the version with the one shown in the **SkillPilot plugins** tab, then select **Add**. You should now see the coach enabled under **Your plugins**.
4. **Connect it.** In the installed plugin, open **Connectors → skillpilot**. If needed, select **Connect**, sign in and approve access. Once you see **Connected**, you’re ready to start learning.

![Under Connectors, Claude shows Connected next to skillpilot.](quickstart-claude-connector.en.webp)

*Claude Web, September 13, 2026.*

If the marketplace is missing or offers an older version, download the current `.plugin` file from the SkillPilot setup page. In Claude, select the file under **Plugins → Add → Upload plugin**, then connect it as described above. [SkillPilot setup page](https://skillpilot.com/plugins#claude-plugin)

## 4. Try your first problem in the chat

Go back to the SkillPilot learning setup and select **Start learning with Claude**. A new Claude chat opens with your start message filled in. Claude may show a warning because the message came from another site. Review the text, then send it using the arrow at the bottom right. Keep the start message private.

![Claude opens with the SkillPilot start message in the composer. The send button is on the right.](quickstart-claude-start-message.en.webp)

*Claude Web, September 13, 2026. The session ID is hidden in the image.*

Your coach knows your course. It begins with a short tour and asks where you’d like to start. Answer **“Let’s start with the refresher.”** The coach then explains the first goal, **Read and write vector components**, and gives you a problem.

![Excerpt from a real session. The coach explains how to read the components of a vector from its arrow and asks for the components of an arrow that goes 4 units right and 1 unit down.](quickstart-chat.en.webp)

Now it’s your turn. **An arrow starts at the origin and goes 4 units right and 1 unit down. What are its components?** Type your answer into the chat. If you get stuck, try asking **“Which number comes first?”** A wrong answer is no problem: the coach explains the slip and gives you another try.

Once you’ve shown that you can do it, the coach saves the goal and moves on to the next one. With Autopilot on, SkillPilot picks it for you. With Autopilot off, you choose from the goals you’re ready for. If your coach offers flashcards or an assessment, you can start those in the chat too.

Take a break whenever you need one. If your session has expired when you return, start a new one with the same ID. Your saved progress carries over. To see your progress on the learning map, select **Open Cockpit**.

## Join the ChatGPT desktop beta test

In the Windows app, open **Plugins → Add → Add marketplace**. You can also reach the plugin browser from **Work**. Paste the GitHub address from the installation guide into **Source** and leave **Git ref** and **Sparse paths** blank. When the marketplace offers **SkillPilot Coach** version **1.2.0** or later, install or update the coach and check the installed version. Follow the sign-in steps if ChatGPT asks to connect it. [Installation guide](https://skillpilot.com/plugins#chatgpt-desktop)

If the sign-in button is missing, [sign in through Windows PowerShell](../deploy/openai-personal-marketplace-release.md#windows-oauth-fallback).

Select **ChatGPT Desktop** and **Start learning with ChatGPT** in SkillPilot. SkillPilot opens a new chat in the desktop app with the **SkillPilot Coach** chip and your start message already filled in. The chat must be set to **Codex** when you send (**Switch mode → Codex**). Select a local project and **This Computer**, and send the message in the chat. Keep it private. If no chat opens, you find the start message in SkillPilot under **The chat does not open?**. You do not need a terminal to learn. Learning in Work is being tested separately.

Gemini is available for accounts set up for the controlled test. [Access requirements by provider](https://skillpilot.com/faq/coach-setup)

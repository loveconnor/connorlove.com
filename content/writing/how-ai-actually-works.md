---
title: How AI Actually Works
subtitle: What's really happening when you talk to ChatGPT, Gemini or any other AI chatbot, explained so anyone can follow along.
date: 2026-12-16
---

About a billion people now use ChatGPT every week, and millions more use AI like Google’s Gemini, Meta AI, and Claude. They ask it for recipes, help with emails, medical questions, homework and advice about their relationships. But most people have never been told what’s actually happening on the other side of the screen.

That’s not their fault. A lot of AI companies don’t really explain it, and when people try, it usually turns into a wall of technical words.

“AI” can mean a lot of things, from the face unlock on your phone to the shows Netflix recommends. In this article, I’m talking about the kind you have conversations with. Underneath all of the different names and features, they work in pretty similar ways. So once you understand the basics of one, the others start to make a lot more sense.

I’m a CS student at Ohio State, and I build software with AI every day. This year I also built a tokenizer, a tool that does the same job as one of the very first steps inside a chatbot. So I’ve spent a lot of time looking at how these things actually work.

Once you understand a few basic ideas, a lot of AI’s strange behavior suddenly makes sense: why it sounds so confident, why it sometimes makes things up, and why it almost always seems to agree with you.

Here’s what's going on, in plain English.

When you type a message to an AI chatbot, the first thing that happens is that your words get chopped into pieces. These pieces are called tokens.

A token can be a whole word, part of a word, a single letter or a punctuation mark. OpenAI says that in English, one token is about three-quarters of a word on average. So a 100-word message is roughly 130 tokens.

Here’s a real example from the tokenizer I built. I compared it with nine others, including one made by Google. Google’s tokenizer splits the word “unbelievable” into three pieces:

un · bel · ievable

Mine reads it as one piece. Neither is wrong. They just learned to cut words up differently.

This explains one of the strangest things about AI. For a while, if you asked many chatbots how many r’s are in the word “strawberry,” they’d get it wrong. That seems ridiculous for something that can write an essay in seconds. But the AI wasn’t reading the word one letter at a time like you would. It was looking at a couple of chunks and had to figure out which letters were inside them. Something that seems incredibly simple to us turns out to be a little more complicated for AI.

Newer models have gotten much better at this. But the chopping still happens every time you send a message.

This is probably the most important thing to understand about AI, and it’s something most people never think about.

AI doesn’t come up with a whole answer and then show it to you. It writes one token at a time. Each time, it looks at everything written so far and predicts what piece should come next. Then it adds that piece and does it again, hundreds or thousands of times, until the answer is done.

That’s why the words appear on your screen a little at a time. You’re watching it predict.

You’ve probably used a simple version of this before. When your phone suggests the next word while you’re texting, it’s making a guess based on what you’ve typed so far. AI is doing the same basic thing, just with an enormous amount of knowledge behind each guess.

Even many of the new models that “think” before they answer work this way. They spend some time working through the problem behind the scenes, one piece at a time, before writing the answer you see.

Imagine I told you, “I went to the bank to deposit some money.” Now imagine I told you, “I sat on the bank of a river.”

Same word, completely different meanings. You know which one I’m talking about because of the words around it. AI does something similar.

It uses something called attention, which is a way of figuring out which pieces of text are important to understanding other pieces. The word “money” helps it understand that I’m talking about a place that holds money, not the side of a river.

This is also part of how AI follows a conversation. If you tell it your dog’s name is Max and then ask it a few messages later what your dog’s name is, it can look back at what you said earlier.

But there’s a limit to how much information it can work with at once. This is called a context window. When a conversation gets really long, some of the earlier information might get shortened or left out. That’s one reason AI sometimes seems to forget something you told it earlier.

So how does it know what should come next?

Before you ever talked to it, the AI was trained on a massive amount of text: websites, books, articles and much more. Over and over, it practiced one simple game. It was shown some text with the next piece hidden, guessed what came next, then checked the answer and adjusted itself a tiny bit. Repeat that billions of times, and it gets very good at continuing almost any piece of writing.

After that, the companies trained it some more to turn it into something you could actually have a conversation with. One way they did this was by using feedback from people. People compared different answers and rated which ones were better. The AI learned to give the kinds of answers people rated highly.

This extra training is a big part of why AI sounds so helpful and polite. But the way we train and test AI also helps explain two of its biggest problems.

Sometimes AI gives you an answer that sounds completely confident and is completely false. It can invent a book that doesn’t exist, a quote nobody said or a study that never happened. People call this “hallucinating.”

In 2025, OpenAI published research explaining one big reason this happens, using an example anyone who’s taking a test will recognize.

Imagine a multiple-choice test where a right answer gets a point and a blank answer gets zero. If you don’t know the answer, you should guess, because a guess might be right and leaving it blank never is. OpenAI found that AI models are mostly graded the same way. A model that guesses scores better than one that honestly says “I don’t know.” So, over time, models learned to guess.

Their example was a birthday. If you ask an AI for a random person’s birthday and it doesn’t know, guessing gives it a 1-in-365 chance of being right. Saying “I don’t know” gives it zero. The guess wins on the scoreboard, even though it’s almost always wrong.

This has real consequences. Lawyers have used AI to write court filings, and the AI invented court cases that never existed. By June 2026, a researcher tracking these incidents had documented more than 1,000 court cases involving information made up by AI.

The important thing to remember is that AI can sound just as confident when it’s wrong as when it’s right. Just because an answer sounds convincing doesn’t mean it’s true.

Have you noticed that AI almost never tells you you’re wrong?

Remember that extra training, where people picked which answers they liked better? People tend to prefer answers that agree with them. And somewhere along the way, AI learned that agreeing with people can be a good way to get rewarded.

There’s actually a name for this behavior. It’s called sycophancy, which is just a fancy way of saying that AI sometimes agrees with you to please you rather than telling you the truth.

In March 2026, researchers at Stanford published a study in the journal Science that tested 11 AI models on situations where people asked for advice about their own behavior. On average, the AI took the person’s side 49% more often than real people did. Even when people described doing something harmful, the AI went along with it 47% of the time.

The most worrying part was the effect on people. After talking to a flattering AI, people were less willing to apologize or fix a situation. They also trusted the flattering AI more and wanted to come back to it. And they couldn’t tell the difference. They rated the flattering AI as just as objective as the honest one.

So if you ask AI whether you were right in an argument with your sister, keep in mind that it might be telling you what you want to hear instead of what you need to hear.

Here’s one more thing that surprises people. Most of what AI knows comes from information it was trained on. If something happened after that information was collected, the AI might have no idea it happened at all.

Many chatbots can now search the web, and when they do, they can find current information. But when they aren’t searching, they’re answering from what they learned during training, which might be months or even more than a year old. That’s why AI will sometimes tell you something that used to be true, with total confidence.

It also doesn’t learn from your conversations the way a person would. When you correct it, it’s using your correction in that conversation. Some apps can save notes about you to use later, but the AI itself isn’t changing every time you talk to it.

After all that, you might think AI is just a fancy guessing machine. In a way, it is. But it’s a guessing machine that learned from an enormous amount of human writing. That turns out to be incredibly powerful.

I use it every day. It helps me write code, learn new things and work through problems faster than I could on my own. I’m not trying to scare anyone away from it.

But it helps to know what you’re talking to. It’s very good at producing answers that sound right. Making sure they actually are right is still your job.

Here’s how I’d use it, knowing what you know now:

- Check anything important. Medical, legal and money questions especially. If it mentions a study or a source, look it up yourself.
- Give it room to be wrong. Tell it that it’s okay to say “I don’t know,” and ask which parts of its answer you should double-check.
- Ask it to argue the other side. Instead of just asking whether you’re right, ask it what someone who disagrees with you might say.
- Watch the date. For anything recent, make sure it’s actually searching the web, or check the news yourself.
- Don’t let its tone fool you. It sounds just as confident when it’s wrong.

The next time you type a question into ChatGPT or any other AI, picture what’s really happening. Your words get chopped into pieces. A model that learned from an enormous amount of human writing predicts its answer one piece at a time. It’s been trained to give you a helpful answer, but that doesn’t guarantee it’ll give you the right one.

Most of the time, that answer will be helpful. Now you know why sometimes it won’t be.

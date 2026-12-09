---
title: I’m Studying for a Job AI Is Learning to Do
subtitle: My thoughts on frontier AI, the software engineering job market, and graduating with a computer science degree in 2028.
date: 2026-11-06
source: https://loveconnor.substack.com/p/im-studying-for-a-job-ai-is-learning
---

## San Francisco Made Me Question My Future

I’m currently studying Computer Science and Engineering at The Ohio State University, and I’m supposed to graduate in 2028. I’m also spending a lot of my free time building an AI coding agent that can do some of the same work I’m going to school for.

It’s a strange position to be in, especially with how quickly AI is improving.

In October 2026, I traveled to San Francisco for Tech Week with a few other students I’m building [Swipz](https://getswipz.com/) with. We were selected to pitch our startup at the NGEN Student Founder Summit, and throughout the week I attended events from Google for Startups, Adobe, and other companies.

I met a lot of founders, engineers, and people working in AI. We talked about startups, building products, and where the technology was heading. But one thing I kept asking people was whether they thought I would have trouble finding a software engineering job after graduation.

Their answers were pretty mixed.

Some people told me college wasn’t really worth it anymore. A few weren’t even computer science graduates, and others said they barely use what they learned in school. They rely on AI for most of their technical work and don’t see much value in spending four years getting a degree.

Others disagreed. They argued that understanding computer science is still important because you need to know what AI is doing, recognize when it’s wrong, and understand the systems you’re building.

Most people agreed on one thing, though: I shouldn’t be worried about finding a job. Companies will still need engineers, and knowing how to use AI will create opportunities.

I understood their perspective, but I wasn’t completely convinced.

Almost everyone I met was using AI. During the conversations and demonstrations I saw, I honestly can’t remember watching someone write a line of code entirely by themselves. Obviously, that doesn’t mean nobody in San Francisco writes code anymore. It just showed me how much these tools have become part of everyday development.

One person I spoke with during Tech Week suggested that a company that might have hired ten junior developers in the past could eventually need only two or three because AI allows a smaller team to accomplish the same amount of work.

It was a prediction, not an actual hiring statistic, but I could see the reasoning behind it. If AI allows experienced engineers to accomplish more with fewer people, why would companies continue hiring the same number of junior developers?

And if fewer companies hire junior developers, what happens to students like me who are trying to enter the industry?

## I’m Building the Technology I’m Worried About

I’ve always wanted to build things and help people. I was never particularly interested in physical, hands-on work, so software development made sense to me. I could come up with an idea, build something on my computer, and make it available for other people to use.

That’s a big reason I decided to study computer science.

Outside of school, I spend most of my time building software, working on products, or experimenting with new tools. One of my current projects is [Handwork](https://handwork.sh/), an AI coding harness I’m writing from scratch in Zig.

Handwork connects AI models to development tools so they can inspect a codebase, search through files, make changes, run commands, and test their work. It’s similar in purpose to tools like Claude Code, Codex, and OpenCode, but I’m building my own runtime to learn how these systems operate and experiment with performance and efficiency.

Essentially, I’m building infrastructure that allows AI to perform software engineering tasks.

I genuinely enjoy doing this. When ChatGPT came out in November 2022, it felt like something I never thought would be possible. At the time, having a computer understand natural language and respond to questions was already impressive.

Now, almost four years later, we’re watching models solve increasingly difficult mathematics problems, assist with scientific research, find security vulnerabilities, and complete development tasks that previously required a lot of manual work.

I use AI every day, and it has made building my projects significantly faster. Trying different models and seeing what they can accomplish is one of my favorite things to do.

But building Handwork has also taught me that there’s a lot more to these systems than connecting a model to a terminal.

One example is handling permissions.

Handwork can read files, edit code, and execute commands on someone’s computer. That means I have to think about what the agent should be allowed to do, which actions need approval, and how users can review what happened.

Say someone asks an agent to review their project without making changes. Telling the model not to edit anything isn’t the same as actually preventing those edits. If the agent still has access to an editing tool, the possibility is there. That’s why I had to build permission controls into the harness instead of relying entirely on instructions given to the model.

Testing creates a similar problem. A command can exit successfully without verifying that the implementation is actually correct. The agent needs to run relevant tests, and someone still needs to understand what those tests are checking.

These are things you don’t necessarily think about when watching a coding-agent demonstration. But when you’re building the system responsible for executing those actions, they become important engineering decisions.

That’s why I don’t believe software engineers are suddenly unnecessary just because models can write code.

At the same time, I can’t ignore how much work these systems are already capable of handling. I’m building these tools because I want them to become more capable, even though those improvements could eventually reduce the amount of work companies need to hire developers to do.

## Frontier AI Is Changing Software Development

One of the reasons I’m concerned about the future is how quickly frontier AI models are improving.

It feels like every few weeks there’s another major release from OpenAI, Anthropic, Google, or one of the other AI labs. Sometimes I find a model I really enjoy using, and before I know it, something better comes out.

The difference between what these systems could do in 2022 and what they can do today is enormous.

Coding agents can now navigate repositories, implement features, debug problems, write tests, and work through multi-step development tasks. Someone can build the foundation of a SaaS product in a few days using tools that didn’t exist a few years ago.

That doesn’t mean the product is production-ready, but the amount of manual work required to get something running has dropped significantly.

There are still areas where AI struggles.

Design is one of them. I can ask a model to generate a website or UI, and while the result might technically work, it often has that generic AI-generated look. The spacing might be strange, the layout might feel repetitive, or the overall design simply doesn’t have the attention to detail I want.

I still spend time correcting that work myself.

Models also make mistakes in code. They misunderstand requirements, introduce bugs, and sometimes make changes that work in one part of an application but break something else.

But I don’t expect these limitations to stay the same forever.

In 2022, getting an AI model to write a basic function correctly was impressive. Today, we’re building agents that can work through entire development workflows.

I have a hard time imagining what these systems will be capable of when I graduate in 2028. Maybe agents will be able to maintain complicated production applications with very little supervision, or maybe progress will slow down as the remaining problems become harder to solve.

Whatever happens, I don’t see software development going back to the way it was before AI.

The bigger question is what that means for the people trying to make a career out of it.

## The Entry-Level Job Market Has a Problem

Even without AI, getting an entry-level software engineering job has become difficult.

Companies have gone through layoffs, hiring slowdowns, and changes in what they expect from applicants. Internships are competitive, and entry-level positions sometimes require experience that students are supposed to gain through those positions.

According to the [Federal Reserve Bank of New York](https://www.newyorkfed.org/research/college-labor-market), unemployment among recent college graduates was 5.2% in the third quarter of 2026. Their underemployment rate was 42.5%, meaning a significant portion of employed graduates were working in jobs that typically don’t require a college degree.

Those numbers cover all majors, not just computer science, but they show how challenging the broader job market has become.

The software engineering numbers aren’t especially encouraging either.

A [July 2026 report from Indeed Hiring Lab](https://hiringlab.indeed.com/2026/07/08/ai-and-job-postings-from-destruction-to-creation/) found that software development job postings were beginning to recover after several years of declines. However, 71% of the increase in postings between May 2025 and May 2026 came from senior positions.

Even after that recovery, software development postings remained about 27.5% below their pre-pandemic level.

Companies are still hiring developers, but much of the recent improvement has been concentrated in positions requiring more experience.

The research that concerns me most comes from Stanford.

In August 2026, researchers at the [Stanford Digital Economy Lab](https://digitaleconomy.stanford.edu/news/canariesaug26/) published updated findings about AI and employment. Using payroll data covering millions of American workers, they found that employment among workers aged 22–25 in highly AI-exposed occupations was about 19% below where it would have been if it had grown at the same rate as employment among similarly aged workers in less-exposed occupations.

The difference appeared to come primarily from reduced hiring rather than existing employees losing their jobs.

That matters because AI doesn’t necessarily have to replace an existing employee to affect someone’s career. A company can simply decide not to hire another developer.

The researchers are careful to point out that their findings don’t prove AI caused the entire employment gap. Other economic factors also affect hiring, and the study didn’t find widespread job displacement across the economy.

[LinkedIn’s February 2026 research](https://economicgraph.linkedin.com/content/dam/me/economicgraph/en-us/PDF/us-software-engineer-talent-landscape-2026.pdf) also found that software engineering hiring has generally followed broader economic trends. The slowdown isn’t something we can blame entirely on AI.

Still, I believe AI is going to change how many employees companies need.

An experienced engineer who can supervise multiple coding agents may eventually accomplish work that previously required a much larger team. That could reduce hiring, particularly for jobs focused on straightforward implementation tasks.

But AI could also make starting a company easier.

Someone with an idea can now build a prototype, launch a website, and test a product without needing a large development team or significant funding.

I expect we’ll see more startups because of this.

In October 2026, [LinkedIn reported](https://news.linkedin.com/2026/linkedin-data-shows-where-opportunity-is-emerging-as-work-changes) that founders who launched startups in 2024 employed 26% fewer people after their first year than founders who launched in 2021.

That doesn’t prove AI caused the difference, but it raises a possibility: we could end up with more companies employing fewer people per company.

AI could create entirely new businesses while reducing the number of employees those businesses need. I’m skeptical of both extremes in the AI jobs debate. I don’t see evidence that everybody is about to become unemployed, but increased productivity doesn’t automatically mean companies will hire more people either.

There will probably be a mix of job displacement, smaller teams, new businesses, and opportunities that don’t exist today.

We can already see changes in hiring at some companies.

In October 2026, [Anthropic published research](https://www.anthropic.com/research/employment-at-anthropic) examining how AI was affecting its own workforce. The company found that junior employees went from representing 27% of technical hires in early 2025 to just 9%.

Anthropic continued growing its technical workforce in absolute terms, and one AI lab isn’t representative of the entire industry. But the company also reported that some engineering managers were hiring fewer junior employees because AI could handle more coding and debugging work.

Meanwhile, the [Bureau of Labor Statistics](https://www.bls.gov/opub/ted/2026/artificial-intelligence-information-technology-and-employment-2024-34.htm) still projects software developer employment to grow 15.8% between 2024 and 2034.

These findings might seem contradictory, but I don’t think they are.

Software engineering can remain a growing profession while becoming harder for someone without experience to enter.

**If companies increasingly want experienced engineers, but AI reduces the amount of entry-level work available, how are students supposed to become experienced engineers?**

Most of what makes someone a good software engineer comes from working on real problems, making mistakes, dealing with complicated systems, and learning from other people. If companies become less willing to hire inexperienced developers, students could lose some of the opportunities that traditionally helped them develop those skills.

That’s the part of this conversation that worries me most.

## What Does a Computer Science Degree Mean in 2028?

One of the conversations I had in San Francisco was about whether studying computer science is still worth it.

I’ve thought about that quite a bit since coming home.

I don’t believe a traditional computer science degree will have the same value in 2028 that it had ten years ago. That doesn’t mean the degree is useless, but having one alone probably won’t be enough to stand out.

At Ohio State, I’m taking courses covering algorithms, data structures, mathematics, systems programming, and other fundamentals.

Some of this material can feel disconnected from the development work I do outside school. I don’t expect to spend my professional career writing mathematical proofs in the same format I do for homework, but the reasoning behind those assignments still matters.

Understanding algorithms, memory management, and how systems work helps you recognize problems that AI might miss. Building Handwork in Zig has reinforced that for me.

I just think universities need to reconsider how students apply that knowledge.

Schools are starting to incorporate AI into their courses, but I’d like to see them go further.

For example, I’d love to take a software engineering course where students build and maintain an actual application using modern AI development tools.

Instead of only submitting individual programming assignments, students could work on a larger codebase throughout the semester. They’d use coding agents, review generated changes, write tests, identify security problems, and deal with requirements that change over time.

They would also need to explain their decisions and demonstrate that they understand the code, rather than just showing that an AI model produced something that works.

I think that would be much better preparation for where software development is heading.

I’m not suggesting that students should stop learning to program without AI. The fundamentals are important, and relying entirely on a model without understanding its output is a bad idea.

But students should also graduate with experience using the tools that are becoming part of professional development.

This is why I place so much value on internships, personal projects, open-source contributions, and building real products.

Classroom assignments teach important concepts, but real projects introduce different challenges. You have to figure out what needs to be built, communicate with people, make decisions, and deal with problems that don’t have an answer waiting in a textbook.

As AI makes basic implementation work easier, those experiences will become even more valuable.

And if companies are increasingly selective about hiring junior developers, students who already have experience building real software may have an advantage.

## I’m Going to Keep Building

After thinking about everything I heard in San Francisco and what the research is showing, I’ve come to a pretty simple conclusion.

I’m going to keep building.

I’m still figuring out what I want to do after college. I could see myself working as a software engineer, continuing freelance development, contracting, or building a company of my own.

One thing I’ve learned is that I enjoy smaller teams where I can make a meaningful contribution.

I’m currently a full-stack engineering intern at [Visor](https://visor.vin/), and one of my favorite parts of working there is getting to contribute to products that people will actually use. My freelance work has taught me how to communicate with clients, understand their requirements, and deliver something useful for their businesses. Building [Swipz](https://getswipz.com/) has given me experience thinking about an entire product, from development to how people interact with it.

With Handwork, I’m getting a better understanding of AI coding agents by building one myself rather than only using tools developed by other companies.

These experiences have taught me things I wouldn’t necessarily learn from classroom assignments. I’ve had to make decisions that affect real projects, work with other people, and take responsibility for what I build.

If companies are going to hire fewer junior engineers, I want to spend the next two years gaining as much practical experience as I can through my projects, internships, freelance work, and working with other developers.

In a way, I’m trying to create some of the experience I would normally expect to gain early in my career before I even graduate.

Of course, that’s not a complete solution to the entry-level hiring problem.

Not every student has the time, resources, or opportunity to take on freelance work or build products outside school. Companies still need to invest in developing junior engineers, and universities need to help prepare students for the industry they’re entering.

Even with everything I’m working on, there’s no guarantee I’ll find a job.

But I’d rather spend the next two years building things, gaining experience, and learning how to use new technology than worrying about a job market I can’t control.

## I Don’t Know What 2028 Will Look Like

When I think back to the people I talked to in San Francisco, I understand why so many of them told me not to worry.

AI is creating new opportunities, and software engineering isn’t disappearing. But that doesn’t mean the path into the industry will stay the same.

I’m excited to see what frontier models will be capable of over the next few years. I want the technology to improve, and I want to keep experimenting with it.

I also recognize that the same improvements could make companies less willing to hire inexperienced developers.

I can’t predict what the job market will look like when I graduate in 2028. What I can do is continue building products, gaining professional experience, learning new tools, and meeting people who are doing work I find valuable.

I still love computer science, and I still want to work in software.

I’m just studying for a career that’s changing before I’ve even entered it.

And I’m helping build some of the technology that’s changing it.

# Review packet: claims

Generated 2026-12-26 by `node scripts/review-packet.mjs` from the source at commit `8e48fb0`. If the source has changed since, regenerate it before reviewing.

**For the second reader.** Each row is one sentence the app shows, quoted
exactly from the source. Check it against the references listed for its entry,
and fill in the last three columns. Do not edit the claim column: a change to
the wording is made in the source and this file is regenerated.

A sentence is the unit, which means some rows state no fact (an instruction, a
definition) and can be marked "not a claim". Splitting is mechanical, so an
abbreviation can occasionally cut a sentence in two; read across the rows.

Tiers are shown as the build has them. Every one of them is a proposal until
someone other than its author confirms it (`docs/02-evidence-rubric.md`).

## First: Routines and the chart

This entry comes first because what it prints is changing. The first build
prints one tier over everything in it. The documents propose a tier for each
part (`docs/04-family-space.md`, the tier table, and ADR-044, decision 6).
None of them settles one: that is the second reader's.

| Part, as `04-family-space.md` names it | The first build prints | Proposed, and printed in the prototype | Tier confirmed | Checked by | Date |
|---|---|---|---|---|---|
| Visual schedule, first / then board, visual timer and reward chart, as aids on their own | Established | **Plausible.** No trial has tested any of them alone in children with ADHD. | | | |
| Sleep routine | Established, not separated out | **Promising.** Two trials of a brief behavioural sleep intervention improved sleep. Benefit beyond sleep was parent-reported in the first and absent in the second. | | | |
| Routines, clear instructions, praise and rewards, as parent-training techniques | Established | **Established** for parenting and conduct outcomes. Blinded effects on core symptoms are small. | | | |

### Routines and the chart (`family-routines`)

Tier: **Established** · audience: parent · references checked against the originals: not yet · reviewed 2026-09, next 2027-09

1. Daley D, et al. (2014). Behavioral interventions in attention-deficit/hyperactivity disorder: a meta-analysis of randomized controlled trials across multiple outcome domains. *Journal of the American Academy of Child and Adolescent Psychiatry*. doi:10.1016/j.jaac.2014.05.013
2. Dekkers TJ, et al. (2022). Meta-analysis: which components of parent training work for children with attention-deficit/hyperactivity disorder?. *Journal of the American Academy of Child and Adolescent Psychiatry*. PMID 34224837
3. Doffer DPA, et al. (2023). Sustained improvements by behavioural parent training for children with attention-deficit/hyperactivity disorder: a meta-analytic review of longer-term child and parental outcomes. *JCPP Advances*. PMC10501699
4. Hiscock H, et al. (2015). Impact of a behavioural sleep intervention on symptoms and sleep in children with attention deficit hyperactivity disorder, and parental mental health: randomised controlled trial. *BMJ*. doi:10.1136/bmj.h68
5. Hiscock H, et al. (2019). Impact of a behavioral intervention, delivered by pediatricians or psychologists, on sleep problems in children with ADHD: a cluster-randomized, translational trial. *Journal of Child Psychology and Psychiatry*. doi:10.1111/jcpp.13083

| # | Part | Claim, quoted exactly | Checked by | Date | Verdict |
|---|---|---|---|---|---|
| 1 | What it is | Routines you build for a part of the day, a first/then pair for a difficult moment, a star chart you run yourself, and worked examples of saying what you noticed. | | | |
| 2 | What it is | The routines, the pair and the chart all appear on the screen you hand to your child. | | | |
| 3 | What the evidence says | Parent training reliably improves parenting and reduces children’s conduct problems, including when the people rating the outcome do not know which families had the training. | | | |
| 4 | What the evidence says | Its effect on core ADHD symptoms is smaller, and in the short term largely disappears when only blinded ratings are counted, though modest effects appear at longer follow-up. | | | |
| 5 | What the evidence says | In plain terms: these tools help the household, and they help behaviour. | | | |
| 6 | What the evidence says | They are not a treatment for the attention and impulsivity themselves. | | | |
| 7 | What the evidence says | ADHD is not caused by parenting, and parenting approaches still measurably help. | | | |
| 8 | What the evidence says | The two components most associated with less negative parenting are the ones here: arranging what comes before a difficult moment, and noticing out loud what you want more of. | | | |
| 9 | What the evidence says | For bedtime, two trials of a short sleep programme helped children with ADHD to sleep better. | | | |
| 10 | What the evidence says | In the first, parents also reported fewer ADHD symptoms and teachers did not. | | | |
| 11 | What the evidence says | The second, which was larger, found no benefit beyond sleep. | | | |
| 12 | What the evidence says | A bedtime routine here is one you name Bedtime. | | | |
| 13 | What it will not do | It will not treat ADHD and it will not make a child concentrate. | | | |
| 14 | What it will not do | It does not run itself: no star is ever awarded by the app, nothing reminds you, and there is deliberately no button that takes a star back. | | | |
| 15 | What it will not do | It keeps no streak and compares nothing between weeks. | | | |
| 16 | What it will not do | It cannot tell you whether a routine is working; you can see that at the door in the morning better than an app can. | | | |

## Modules

### Medication log (`medication`)

Tier: **Established** · audience: adult · references checked against the originals: not yet · reviewed 2026-09, next 2027-09

1. Cortese S, et al. (2018). Comparative efficacy and tolerability of medications for attention-deficit hyperactivity disorder in children, adolescents, and adults: a systematic review and network meta-analysis. *Lancet Psychiatry*. 10.1016/S2215-0366(18)30269-4
2. National Institute for Health and Care Excellence (2019). Attention deficit hyperactivity disorder: diagnosis and management (NG87). *NICE guideline*. https://www.nice.org.uk/guidance/ng87

| # | Part | Claim, quoted exactly | Checked by | Date | Verdict |
|---|---|---|---|---|---|
| 1 | What it is | A daily record of what you take, how the day went, when the medication started and stopped working, and anything you noticed in your body. | | | |
| 2 | What it is | It turns a fortnight of days into a record you can print and hand to your prescriber. | | | |
| 3 | What it is | It records what you tell it and nothing else: there is no measurement here, and no scoring. | | | |
| 4 | What the evidence says | Medication has the strongest evidence base of any treatment for ADHD, across a large number of randomised trials in adults. | | | |
| 5 | What the evidence says | That evidence is for the treatment, not for this log. | | | |
| 6 | What the evidence says | What the log does is make your own report of it clearer: decisions about starting, adjusting or stopping a medication rest on what a prescriber can learn in a short appointment, and a written record of fourteen days is a better account of those days than anyone can give from memory. | | | |
| 7 | What the evidence says | That is the whole claim, and it is the reason this is marked as supporting an established treatment rather than being one. | | | |
| 8 | What it will not do | It will not tell you or your prescriber what dose to take, when to take it, or whether to change anything. | | | |
| 9 | What it will not do | It does not calculate doses, check interactions, or say whether to take one today. | | | |
| 10 | What it will not do | It cannot tell you whether a bad week was the medication, the sleep, or the week. | | | |
| 11 | What it will not do | It is not a diagnosis and not a medical device, and the page it produces is a record of what you reported, not a measurement of you. | | | |
| 12 | What it will not do | Nothing in it is hidden from you: everything your prescriber sees, you see first, in the same words. | | | |

### Sleep (`sleep`)

Tier: **Promising** · audience: adult · references checked against the originals: not yet · reviewed 2026-09, next 2027-03

1. Yang X, Zhang L, Yu J, Wang M (2025). Short-term and long-term effect of non-pharmacotherapy for adults with ADHD: a systematic review and network meta-analysis. *Frontiers in Psychiatry*. 10.3389/fpsyt.2025.1516878
2. Nimmo-Smith V, et al. (2020). Non-pharmacological interventions for adult ADHD: a systematic review. *Psychological Medicine*. PMID 32036811

| # | Part | Claim, quoted exactly | Checked by | Date | Verdict |
|---|---|---|---|---|---|
| 1 | What it is | A short record of when you went to bed, when you got up, and what the night was like. | | | |
| 2 | What it is | It is a record, not a sleep tracker: nothing is measured, and everything here is what you noticed yourself. | | | |
| 3 | What the evidence says | Sleep problems are common in adults with ADHD and are well documented. | | | |
| 4 | What the evidence says | Cognitive behavioural therapy for insomnia has strong evidence in the general adult population, and the techniques it uses start from exactly this kind of record. | | | |
| 5 | What the evidence says | Direct trials in adults with ADHD are fewer and smaller, which is why this is marked promising rather than established. | | | |
| 6 | What the evidence says | Keeping the record is a first step that the evidenced approaches begin with; it is not itself the treatment. | | | |
| 7 | What it will not do | It will not diagnose insomnia, sleep apnoea or any other sleep disorder, and it cannot tell you whether your sleep is caused by ADHD, by medication, or by something else. | | | |
| 8 | What it will not do | It measures nothing while you sleep. | | | |
| 9 | What it will not do | It will not tell you when to go to bed. | | | |
| 10 | What it will not do | If you snore heavily, stop breathing in the night, or fall asleep during the day without meaning to, those are worth raising with a doctor rather than logging here. | | | |

### Planning and getting started (`planning`)

Tier: **Established** · audience: adult · references checked against the originals: not yet · reviewed 2026-09, next 2027-09

1. Ostinelli EG, et al. (2025). Comparative efficacy and acceptability of pharmacological, psychological, and neurostimulatory interventions for ADHD in adults: a systematic review and component network meta-analysis. *Lancet Psychiatry*. doi:10.1016/S2215-0366(24)00360-2
2. Gosling CJ, et al. (2025). Benefits and harms of ADHD interventions: umbrella review and platform for shared decision making. *BMJ*. doi:10.1136/bmj-2025-085875
3. Safren SA, et al. (2010). Cognitive behavioral therapy vs relaxation with educational support for medication-treated adults with ADHD and persistent symptoms. *JAMA*. doi:10.1001/jama.2010.1192
4. Solanto MV, et al. (2010). Efficacy of meta-cognitive therapy for adult ADHD. *American Journal of Psychiatry*. doi:10.1176/appi.ajp.2009.09081123

| # | Part | Claim, quoted exactly | Checked by | Date | Verdict |
|---|---|---|---|---|---|
| 1 | What it is | Five small tools, four of them taken from the cognitive-behavioural programmes written for adults with ADHD: a plan for the day, a way of breaking something down so the first step is small enough to start, a note of how long you thought a job would take against how long it did, and if–then prompts that decide in advance what will set something off. | | | |
| 2 | What it is | The fifth is a timer that runs a stretch on one thing, then a break, then another, and it does not come from those programmes. | | | |
| 3 | What the evidence says | Cognitive behavioural therapy written for adults with ADHD has repeated trial support. | | | |
| 4 | What the evidence says | A 2025 network meta-analysis of 113 trials found it better than placebo on symptoms rated by clinicians at about 12 weeks, and not on people’s own ratings of themselves. | | | |
| 5 | What the evidence says | At about 52 weeks, from five studies, the benefit was on people’s own ratings only. | | | |
| 6 | What the evidence says | A 2025 umbrella review put the certainty of its effect on clinicians’ ratings at moderate. | | | |
| 7 | What the evidence says | Planning, task breakdown and time estimation are components of those programmes rather than additions to them. | | | |
| 8 | What the evidence says | What the trials tested, though, was the programme: a course of sessions with a therapist, over weeks. | | | |
| 9 | What the evidence says | They did not test four screens in an app. | | | |
| 10 | What the evidence says | Two of these tools — breaking a task down, and if–then prompts — are named in this project’s own evidence rubric as examples of plausible-but-untested, and they say so on themselves. | | | |
| 11 | What the evidence says | The estimation tool has the strongest claim of the four, because the correction it offers comes from your own recorded numbers rather than from the app having an opinion. | | | |
| 12 | What the evidence says | The timer has the weakest claim of the five and is marked as such where it sits: timers of this kind have no trials behind them in adults with ADHD, and the familiar lengths — twenty-five minutes of work, five of break, a longer one after four — are a method somebody published in the nineteen-nineties rather than anything that was measured. | | | |
| 13 | What the evidence says | They are offered as settings you can change, because that is what they are. | | | |
| 14 | What the evidence says | What is reasonable about it is the mechanism rather than the numbers: putting time somewhere you can see it, and making starting a smaller decision than finishing. | | | |
| 15 | What it will not do | It will not make you do any of it. | | | |
| 16 | What it will not do | Nothing here counts what you finished, keeps a run going, or compares this week with last: there is no score to lose and nothing to be behind on. | | | |
| 17 | What it will not do | The timer will not interrupt you and cannot — there is no sound and no notification anywhere in this app — so if a stretch ends while you are finally going, nothing stops you, and nothing counts the stretch you did not take. | | | |
| 18 | What it will not do | It is not a therapy course, and using it is not the same as doing one — if the trials are what you are after, what they tested was a therapist. | | | |
| 19 | What it will not do | It cannot tell you which things matter, and it will not decide anything for you. | | | |

Tools in this module that carry a tier of their own: Break something down (Plausible); Focus for a while (Plausible); If this, then that (Plausible).

### Mindfulness practice (`mindfulness`)

Tier: **Promising** · audience: adult · references checked against the originals: not yet · reviewed 2026-09, next 2027-03

1. Yang X, Zhang L, Yu J, Wang M (2025). Short-term and long-term effect of non-pharmacotherapy for adults with ADHD: a systematic review and network meta-analysis. *Frontiers in Psychiatry*. doi:10.3389/fpsyt.2025.1516878
2. Kim HH, Jung NH (2025). Mindfulness-based interventions for adults with ADHD: a systematic review and meta-analysis. *Medicine*. doi:10.1097/MD.0000000000044308

| # | Part | Claim, quoted exactly | Checked by | Date | Verdict |
|---|---|---|---|---|---|
| 1 | What it is | Three short practices — three minutes, five, or ten — written out as steps, with a timer. | | | |
| 2 | What it is | No audio, no voice and no subscription: what is here is text, because audio files would either weigh down the download or have to be fetched, and this app fetches nothing. | | | |
| 3 | What the evidence says | The honest position is that this is thinner than it is usually sold as. | | | |
| 4 | What the evidence says | Mindfulness-based cognitive therapy ranked near the top of non-drug approaches in a 2025 network meta-analysis of 37 randomised trials in adults — but the same review rated confidence in most of that evidence low or very low, with around half the trials at high risk of bias, and a 2025 meta-analysis of mindfulness interventions in adults reached much the same conclusion. | | | |
| 5 | What the evidence says | What was trialled was also a taught course, usually eight weeks with a teacher, not three screens of instructions. | | | |
| 6 | What the evidence says | Treat it as worth trying rather than as established, which is what "promising" means here. | | | |
| 7 | What it will not do | It will not treat ADHD, and nobody should stop anything on the strength of it. | | | |
| 8 | What it will not do | It does not count how many days in a row you have practised, because there is no such number here and a practice you can fall behind on is one more thing to fail at. | | | |
| 9 | What it will not do | It will not tell you whether you did it right — the moment you notice you stopped paying attention is the practice working, not you doing it badly. | | | |
| 10 | What it will not do | And it is not a substitute for the taught course the trials actually tested. | | | |

### Moving (`exercise`)

Tier: **Promising** · audience: adult · references checked against the originals: not yet · reviewed 2026-09, next 2027-03

1. Yang X, Zhang L, Yu J, Wang M (2025). Short-term and long-term effect of non-pharmacotherapy for adults with ADHD: a systematic review and network meta-analysis. *Frontiers in Psychiatry*. doi:10.3389/fpsyt.2025.1516878
2. Nimmo-Smith V, et al. (2020). Non-pharmacological interventions for adult ADHD: a systematic review. *Psychological Medicine*. PMID 32036811

| # | Part | Claim, quoted exactly | Checked by | Date | Verdict |
|---|---|---|---|---|---|
| 1 | What it is | Somewhere to note what you did and roughly how long. | | | |
| 2 | What it is | A walk to the shop counts and so does an hour of football; this does not rank them, add them up, or set a target. | | | |
| 3 | What the evidence says | Less than the way it is usually talked about. | | | |
| 4 | What the evidence says | What has been reported reasonably consistently is an acute effect: attention measures improve for a while after a bout of exercise, in adults with ADHD as in adults generally. | | | |
| 5 | What the evidence says | The studies are small, they differ a great deal from each other in what was done and for how long, and the lasting effect on core symptoms is much less clear than the short-term one. | | | |
| 6 | What the evidence says | That is why this is promising rather than established. | | | |
| 7 | What the evidence says | It is worth knowing that the effect anyone has measured is closer to "the next hour goes better" than to "this treats the condition". | | | |
| 8 | What it will not do | It will not treat ADHD and it is not a substitute for anything that does. | | | |
| 9 | What it will not do | It sets no target: there is no weekly minimum here, no total, and no streak, because a target is a thing to fall short of and this app does not build those. | | | |
| 10 | What it will not do | It will not tell you what to do or how much — that is between you and anyone who knows your body, and if there is a reason to be careful about exertion, this log has no idea about it. | | | |

### Preparing for an assessment (`preparation`)

Tier: **Established** · audience: adult · references checked against the originals: not yet · reviewed 2026-09, next 2027-09

1. National Institute for Health and Care Excellence (2019). Attention deficit hyperactivity disorder: diagnosis and management (NG87). *NICE guideline*. https://www.nice.org.uk/guidance/ng87
2. Ustün B, Adler LA, Rudin C, Faraone SV, Lane MJ, Kessler RC, et al. (2017). The World Health Organization Adult Attention-Deficit/Hyperactivity Disorder Self-Report Screening Scale for DSM-5. *JAMA Psychiatry*. PMC5470397

| # | Part | Claim, quoted exactly | Checked by | Date | Verdict |
|---|---|---|---|---|---|
| 1 | What it is | A place to write down specific examples of how things actually go — what happened, where, what was going on beforehand, and what it cost you — and a place to gather what you can find out about your own childhood. | | | |
| 2 | What it is | It prints as a dated page to take to a first appointment. | | | |
| 3 | What the evidence says | The evidence here is for assessment, not for this. | | | |
| 4 | What the evidence says | Diagnosis of ADHD in adults rests on a clinical interview that asks for specific examples, across more than one setting, and for evidence that the pattern was present in childhood — several symptoms before age twelve, under DSM-5. | | | |
| 5 | What the evidence says | Clinicians ask for examples because impressions are hard to work with, and people arrive with impressions. | | | |
| 6 | What the evidence says | What this does is the same thing the medication log does at the other end of treatment: it replaces recollection with a record. | | | |
| 7 | What the evidence says | The record is what has the evidence behind it. | | | |
| 8 | What the evidence says | Writing one down has not been tested as an intervention and is not claimed as one. | | | |
| 9 | What it will not do | It cannot tell you whether you have ADHD, and it does not try. | | | |
| 10 | What it will not do | There is no score, no threshold and no total that means anything: writing fifteen entries does not indicate more than writing three, and the app has no opinion about which you should have. | | | |
| 11 | What it will not do | It is not a screening questionnaire — validated ones exist, and the Library says which and where they are published. | | | |
| 12 | What it will not do | It will not shorten a waiting list, and it cannot make a clinician agree with you. | | | |

### What we have noticed (`family-observations`)

Tier: **Established** · audience: parent · references checked against the originals: not yet · reviewed 2026-09, next 2027-09

1. National Institute for Health and Care Excellence (2019). Attention deficit hyperactivity disorder: diagnosis and management (NG87). *NICE guideline*. https://www.nice.org.uk/guidance/ng87
2. Wolraich ML, Lambert W, Doffing MA, Bickman L, Simmons T, Worley K (2003). Psychometric properties of the Vanderbilt ADHD Diagnostic Parent Rating Scale in a referred population. *Journal of Pediatric Psychology*. doi:10.1093/jpepsy/jsg046

| # | Part | Claim, quoted exactly | Checked by | Date | Verdict |
|---|---|---|---|---|---|
| 1 | What it is | Somewhere to write down specific things as they happen, with when, where, what was going on beforehand and whether anything helped. | | | |
| 2 | What it is | It prints as a dated list to take to an appointment, with a line saying how many entries there are and which settings they came from. | | | |
| 3 | What the evidence says | The evidence is for assessment, not for this. | | | |
| 4 | What the evidence says | A diagnosis in a child rests on evidence of difficulty in more than one setting, over months, with information from more than one adult — which is why clinicians ask for examples and why guidelines describe the process as taking time rather than an appointment. | | | |
| 5 | What the evidence says | Parents arrive with impressions because impressions are what a month leaves behind. | | | |
| 6 | What the evidence says | A dated record of specific things is what turns that into something a clinician can work with. | | | |
| 7 | What the evidence says | Writing one down has not been trialled as an intervention and is not claimed as one. | | | |
| 8 | What it will not do | It cannot tell you whether your child has ADHD, whether to seek an assessment, or whether what you have written down is a lot. | | | |
| 9 | What it will not do | There is no score here and no total that means anything — fifteen entries does not indicate more than three, and the app has no view on which you should have. | | | |
| 10 | What it will not do | It does not label anything: nothing you write becomes a category, a subscale or a suspected condition. | | | |
| 11 | What it will not do | It will not shorten a waiting list, and it is not a screening questionnaire — those exist, and they are filled in with a clinician. | | | |

### For your child (`child-tools`)

Tier: **Plausible** · audience: child · references checked against the originals: not yet · reviewed 2026-09, next 2027-09

1. Dekkers TJ, et al. (2022). Meta-analysis: which components of parent training work for children with attention-deficit/hyperactivity disorder?. *Journal of the American Academy of Child and Adolescent Psychiatry*. PMID 34224837

| # | Part | Claim, quoted exactly | Checked by | Date | Verdict |
|---|---|---|---|---|---|
| 1 | What it is | The screen you hand over. | | | |
| 2 | What it is | It shows a timer your child can start, the routine you built, the first/then pair you set, and their star chart to look at. | | | |
| 3 | What it is | There is nothing to type and nowhere to go from it, and getting back out needs your code. | | | |
| 4 | What the evidence says | These are ordinary implementations of two things the parent-training literature does support: making what is coming visible in advance, and making a next step concrete. | | | |
| 5 | What the evidence says | Externalising time is a reasonable answer to a real difficulty with judging it, and a first/then board is the simplest form of arranging what comes before a difficult moment. | | | |
| 6 | What the evidence says | None of that is the same as evidence for these four screens: no trial has tested this timer or this board, and this project rates that kind of thing plausible rather than established. | | | |
| 7 | What the evidence says | Some families find them useful and some do not. | | | |
| 8 | What it will not do | It will not treat anything, and it is not a reward system that runs itself — the chart here only shows what you have already given. | | | |
| 9 | What it will not do | It collects nothing about your child: there is no text entry, nothing is recorded about what they pressed, and there is no way from this screen to your data, to the rest of the app, or to the internet. | | | |
| 10 | What it will not do | It does not replace being in the room. | | | |

## Things the Library says Adnotia will not build

### Brain training and working-memory games

1. Westwood SJ, et al. (2023). Computerized cognitive training in attention-deficit/hyperactivity disorder (ADHD): a meta-analysis of randomized controlled trials with blinded and objective outcomes. *Molecular Psychiatry*. PMC10208955
2. Rapport MD, et al. (2013). Do programs designed to train working memory, other executive functions, and attention benefit children with ADHD? A meta-analytic review. *Clinical Psychology Review*. doi:10.1016/j.cpr.2013.08.005

| # | Part | Claim, quoted exactly | Checked by | Date | Verdict |
|---|---|---|---|---|---|
| 1 | What it is | Apps and programmes that have you practise memory or attention tasks daily, on the promise that the skill will carry over into the rest of your life. | | | |
| 2 | What it is | It is the single most common thing paid ADHD apps sell. | | | |
| 3 | Why it is not here | A meta-analysis of 36 randomised trials found that when the people rating the outcome did not know who had been trained, the training had no effect on total ADHD symptoms or on hyperactivity and impulsivity. | | | |
| 4 | Why it is not here | What remained was small, short-term and specific to one setting. | | | |
| 5 | Why it is not here | An earlier review found no carry-over into school or behaviour, and identified large rater effects: unblinded raters saw improvement that blinded raters did not. | | | |
| 6 | Why it is not here | Training improves the trained task. | | | |
| 7 | Why it is not here | It does not improve ADHD. | | | |
| 8 | What would change this | Blinded trials with objective outcomes showing transfer to daily functioning, not to another version of the trained task. | | | |

### Neurofeedback

1. Westwood SJ, et al. (2023). Computerized cognitive training in attention-deficit/hyperactivity disorder (ADHD): a meta-analysis of randomized controlled trials with blinded and objective outcomes. *Molecular Psychiatry*. PMC10208955

| # | Part | Claim, quoted exactly | Checked by | Date | Verdict |
|---|---|---|---|---|---|
| 1 | What it is | Training that shows you a live signal from your own brain activity and rewards you for shifting it, usually over dozens of clinic sessions. | | | |
| 2 | Why it is not here | Effects in blinded, sham-controlled trials have been small or absent, and the time and equipment cost is large. | | | |
| 3 | Why it is not here | The same pattern as brain training: it looks better when the person rating it knows who was treated. | | | |
| 4 | What would change this | Well-controlled sham-comparison evidence. | | | |
| 5 | What would change this | This is a live literature and the entry should be revisited rather than assumed settled. | | | |

### Elimination diets and supplements

_No references._

| # | Part | Claim, quoted exactly | Checked by | Date | Verdict |
|---|---|---|---|---|---|
| 1 | What it is | Removing foods or additives, or taking omega-3, zinc, iron or magnesium, as a treatment for ADHD rather than for a deficiency a clinician has found. | | | |
| 2 | Why it is not here | Effects in adults are small or absent, the studies disagree with each other, and the market around them overclaims heavily. | | | |
| 3 | Why it is not here | A modest effect of omega-3 has been reported and is worth knowing about; it is not a treatment, and this app will not sell it as one. | | | |
| 4 | What would change this | Consistent effects at a size that matters, in adults, from trials that were not run by the people selling the supplement. | | | |

### "Which ADHD type are you" quizzes

1. Kessler RC, et al. (2005). The World Health Organization Adult ADHD Self-Report Scale (ASRS). *Psychological Medicine*. doi:10.1017/S0033291704002892

| # | Part | Claim, quoted exactly | Checked by | Date | Verdict |
|---|---|---|---|---|---|
| 1 | What it is | Quizzes that sort people into named types — inattentive, ring of fire, limbic, and so on — usually as the entry point to a paid programme. | | | |
| 2 | Why it is not here | The types are not validated and most are not falsifiable: there is no result that would show one to be wrong. | | | |
| 3 | Why it is not here | They also compete for attention with validated screening instruments such as the ASRS, which this app does not include. | | | |
| 4 | Why it is not here | That is why they are named rather than ignored. | | | |
| 5 | What would change this | A typology with published validation and a stated way of being wrong. | | | |

### Anything that says it rewires, retrains or cures

_No references._

| # | Part | Claim, quoted exactly | Checked by | Date | Verdict |
|---|---|---|---|---|---|
| 1 | What it is | Programmes promising to fix ADHD itself, usually in a fixed number of weeks. | | | |
| 2 | Why it is not here | Unfalsifiable by construction. | | | |
| 3 | Why it is not here | There is no result these claims would accept as failure, which is what separates them from a treatment that can be tested. | | | |
| 4 | What would change this | A specific, measurable claim and a trial that could have failed to support it. | | | |

### Anything that works out a dose

_No references._

| # | Part | Claim, quoted exactly | Checked by | Date | Verdict |
|---|---|---|---|---|---|
| 1 | What it is | Calculators, schedules and prompts that suggest how much to take, or when, or whether to take it today. | | | |
| 2 | Why it is not here | This one is not about evidence. | | | |
| 3 | Why it is not here | It is the first of the hard exclusions in the scope document, and it is what keeps this a record of what you reported rather than something that influences treatment. | | | |
| 4 | Why it is not here | Nothing here stands in for the person who prescribes. | | | |
| 5 | What would change this | Nothing. | | | |
| 6 | What would change this | Removing this would need a change to the scope document and a very good reason, written down. | | | |

## Guidance pages for parents

### What an assessment involves

Tier: **Promising** · references checked against the originals: not yet

1. National Institute for Health and Care Excellence (2019). Attention deficit hyperactivity disorder: diagnosis and management (NG87). *NICE guideline*. https://www.nice.org.uk/guidance/ng87

| # | Part | Claim, quoted exactly | Checked by | Date | Verdict |
|---|---|---|---|---|---|
| 1 | sub | Worth knowing before you start, because it is slower and less like a test than most people expect. | | | |
| 2 | points[1] | It is made by a clinician, over time, and not in one appointment. | | | |
| 3 | points[1] | The picture is built from several conversations rather than settled in the first. | | | |
| 4 | points[2] | It needs evidence from more than one setting. | | | |
| 5 | points[2] | Home and school is the usual pair, which is why a teacher is often asked for a view and why an appointment can wait on one. | | | |
| 6 | points[3] | It needs information from more than one adult who knows the child. | | | |
| 7 | points[3] | What you have noticed matters, and so does what somebody else has noticed independently. | | | |
| 8 | points[4] | It asks about difficulty rather than behaviour on its own. | | | |
| 9 | points[4] | The question is not whether a child is lively, it is whether something is getting in the way for them. | | | |
| 10 | points[5] | A screening form is the start of that, never the end of it. | | | |
| 11 | points[5] | Filling one in is not being assessed, and a form is not a diagnosis in either direction. | | | |
| 12 | threshold | A threshold is a screening convention, not a verdict. | | | |
| 13 | threshold | It is set to catch as many children as possible who should be looked at, which means it also lets some through. | | | |
| 14 | threshold | If the concern has persisted, it is worth raising whatever a form said — and saying that the form came out low is itself useful information for the person you raise it with. | | | |
| 15 | routes[1] | Routes differ by country, and differ again between public and private care. | | | |
| 16 | routes[1] | In most places the first step is a GP, family doctor or paediatrician, who refers on. | | | |
| 17 | routes[2] | Some school systems can start their own process in parallel. | | | |
| 18 | routes[2] | That is a different assessment from a clinical one and it answers a different question — what support the school will put in — but the two often inform each other. | | | |
| 19 | routes[3] | Waiting lists in public systems can be long, sometimes years. | | | |
| 20 | routes[3] | It is worth asking what the wait is when you ask for the referral, so that whatever you decide next, you are deciding it knowing. | | | |
| 21 | routes[4] | Taking a written record of specific, dated examples makes the first appointment go further than trying to recall a year of them in twenty minutes. | | | |

### If they are under six

Tier: **Promising** · references checked against the originals: not yet

1. National Institute for Health and Care Excellence (2019). Attention deficit hyperactivity disorder: diagnosis and management (NG87). *NICE guideline*. https://www.nice.org.uk/guidance/ng87

| # | Part | Claim, quoted exactly | Checked by | Date | Verdict |
|---|---|---|---|---|---|
| 1 | sub | There is no free, validated screening form for this age, so this app does not offer one. | | | |
| 2 | sub | Here is what is worth knowing instead. | | | |
| 3 | ordinary | Short attention, a great deal of movement, and very little impulse control are ordinary in three, four and five-year-olds. | | | |
| 4 | ordinary | That is not a hedge — it is the actual reason no screening form is validated here. | | | |
| 5 | ordinary | The behaviours a form would ask about are close to universal at this age, so a form cannot separate the children it is meant to find. | | | |
| 6 | raise[1] | Difficulty that shows up in more than one place — at home and at nursery or preschool, not only in one of them. | | | |
| 7 | raise[2] | Difficulty that is out of step with other children of the same age, as judged by someone who sees a lot of them, such as a nursery keyworker. | | | |
| 8 | raise[3] | Difficulty that is getting in the way: of learning, of friendships, of family life, or of the child themselves being able to do what they want to do. | | | |
| 9 | raise[4] | Difficulty that has lasted, rather than arrived with a new baby, a house move, a bereavement or a change of setting. | | | |
| 10 | describe | Specifics travel and impressions do not. | | | |
| 11 | describe | "Cannot sit still" is hard to act on; "gets up eleven times during a fifteen-minute story session, every session, while the others stay" is something a health visitor or GP can do something with. | | | |
| 12 | describe | The log is for collecting exactly that. | | | |
| 13 | who | A health visitor, a GP or family doctor, or the nursery or preschool SENCO where there is one. | | | |
| 14 | who | Guidelines for this age generally start with support for parents rather than with an assessment of the child, and that is not a brush-off: it is what has the evidence behind it at this age. | | | |

### If they are thirteen or older

Tier: **Promising** · references checked against the originals: not yet

1. National Institute for Health and Care Excellence (2019). Attention deficit hyperactivity disorder: diagnosis and management (NG87). *NICE guideline*. https://www.nice.org.uk/guidance/ng87
2. Wolraich ML, Lambert W, Doffing MA, Bickman L, Simmons T, Worley K (2003). Psychometric properties of the Vanderbilt ADHD Diagnostic Parent Rating Scale in a referred population. *Journal of Pediatric Psychology*. doi:10.1093/jpepsy/jsg046

| # | Part | Claim, quoted exactly | Checked by | Date | Verdict |
|---|---|---|---|---|---|
| 1 | sub | The usual parent form stops being validated here, and this app will not pretend otherwise. | | | |
| 2 | why | The parent rating scale many clinicians use is validated for ages six to twelve. | | | |
| 3 | why | Past that, a score from it does not mean what the score is supposed to mean, and an app that handed you one anyway would be giving you a number instead of an answer. | | | |
| 4 | why | The self-report scales for adolescents are proprietary, and this app does not collect self-report from a child in any case. | | | |
| 5 | instead[1] | The observation log is the preparation tool for this age. | | | |
| 6 | instead[1] | Dated, specific examples from more than one setting are what an assessment asks for, and they do not stop being useful because a form has run out. | | | |
| 7 | instead[2] | School is a stronger source at this age, not a weaker one. | | | |
| 8 | instead[2] | Subject teachers see a narrow slice each, and several narrow slices that agree carry weight. | | | |
| 9 | instead[3] | An older child has a view of their own about what is hard, and it is worth hearing first-hand rather than only through you. | | | |
| 10 | instead[3] | That conversation belongs to you and them rather than to this app, which is why there is nothing here that asks them. | | | |
| 11 | instead[4] | The route is the same as at any age: a GP or family doctor, who refers on. | | | |
| 12 | later | Plenty of people are assessed for the first time as teenagers or as adults, often when demands rise and what used to be manageable stops being. | | | |
| 13 | later | It is not too late and it is not evidence that nothing is there. | | | |

### Talking to the school

Tier: **Established** · references checked against the originals: not yet

1. Pyle K, Fabiano GA (2017). Daily report card intervention and attention deficit hyperactivity disorder: a meta-analysis of single-case studies. *Exceptional Children*. doi:10.1177/0014402917706370
2. Vannest KJ, Davis JL, Davis CR, Mason BA, Burke MD (2010). Effective intervention for behavior with a daily behavior report card: a meta-analysis. *School Psychology Review*. doi:10.1080/02796015.2010.12087748

| # | Part | Claim, quoted exactly | Checked by | Date | Verdict |
|---|---|---|---|---|---|
| 1 | sub | What to ask for, in the words schools use for it, and the one classroom tool with a decent amount of evidence behind it. | | | |
| 2 | before[1] | Ask for the class teacher first. | | | |
| 3 | before[1] | Systems differ by country — a SENCO in England, a school counsellor or 504 coordinator in the United States, a learning support coordinator elsewhere — but the person who sees your child all day is the one who has to run whatever you agree, so they are the useful first conversation either way. | | | |
| 4 | before[2] | Take specific, dated examples rather than a summary. | | | |
| 5 | before[2] | "He has not settled all term" is hard for a teacher to act on; "he has come home without the reading book eleven times since September, and I have the dates" is something two people can work on together. | | | |
| 6 | before[3] | Ask what the school is already seeing before you say what you are seeing. | | | |
| 7 | before[3] | It is worth knowing whether the difficulty shows up there at all, and a teacher who has been listened to first tends to be a better ally afterwards. | | | |
| 8 | before[4] | None of this needs a diagnosis first. | | | |
| 9 | before[4] | A school can put support in place without one, and waiting for an assessment before asking usually costs a year. | | | |
| 10 | what | A short list of things the child is aiming for, written down, rated by the teacher every day, and sent home the same day so that something small and good happens at home that evening. | | | |
| 11 | what | Three to five targets is usual. | | | |
| 12 | what | It is not a punishment record and it is not a behaviour report in the ordinary sense: nothing is taken away for a bad day, and the next day starts again. | | | |
| 13 | evidence | The daily report card is one of the better-supported classroom tools for ADHD. | | | |
| 14 | evidence | Two meta-analyses of single-case studies find consistent improvement on the behaviours the card targets, across a good many children and classrooms. | | | |
| 15 | evidence | What that evidence does not show is a change in the attention and impulsivity themselves; it shows the targeted behaviour improving while the card is running. | | | |
| 16 | evidence | That is still worth having, and it is worth knowing which one you are being offered. | | | |
| 17 | matters | Two findings are directly useful when you ask. | | | |
| 18 | matters | Effects are larger when the card runs across the whole day rather than in one lesson, and larger when home is involved rather than the card staying inside the school. | | | |
| 19 | matters | Both are things you can ask for by name. | | | |
| 20 | ask[1] | Three to five targets, no more. | | | |
| 21 | ask[1] | A card with twelve things on it gets abandoned in a fortnight, by everyone. | | | |
| 22 | ask[2] | Each target written as the thing to do rather than the thing to stop. | | | |
| 23 | ask[2] | "Starts work within two minutes of being asked" rather than "does not disrupt". | | | |
| 24 | ask[3] | Each target defined so that two different adults would rate the same day the same way. | | | |
| 25 | ask[3] | If a supply teacher could not fill it in, it is not specific enough yet. | | | |
| 26 | ask[4] | A rating every day, not a summary at the end of the week. | | | |
| 27 | ask[4] | The daily part is the part that does the work. | | | |
| 28 | ask[5] | The whole day covered, or at least the parts that are hardest, rather than a single lesson. | | | |
| 29 | ask[6] | The card coming home the same day, and something small and certain happening at home that evening. | | | |
| 30 | ask[6] | Small and certain beats large and occasional. | | | |
| 31 | ask[7] | A date to review it. | | | |
| 32 | ask[7] | Targets that have been met for a few weeks should be replaced, and a card nobody has looked at since October should be either fixed or stopped. | | | |
| 33 | home | The reward at home is not a bribe and it is not optional decoration — it is the half of the intervention that you run, and the evidence is stronger when it is there. | | | |
| 34 | home | It does not have to cost anything: choosing the story, twenty minutes of your undivided attention, staying up fifteen minutes later. | | | |
| 35 | home | A day that misses a target still ends with the day being over. | | | |
| 36 | home | Nothing is taken back, and tomorrow starts at nothing to nothing. | | | |
| 37 | notUs | There is nowhere here to enter a teacher’s ratings, and there will not be. | | | |
| 38 | notUs | The ratings are the school’s record, made by the person who was there, and a private copy of them in a notebook is not the thing that works — the teacher rating it daily and the reward following that evening is. | | | |
| 39 | notUs | Keeping a school record in here would also make this app somewhere a child’s school file lives, which it is deliberately not. | | | |
| 40 | notUs | Ask the school for its own form; most that run cards already have one. | | | |
| 41 | refused[1] | Ask what they would do instead. | | | |
| 42 | refused[1] | A school that will not run a card often has something else it already runs, and knowing what it is beats a stalemate. | | | |
| 43 | refused[2] | Ask for it in writing, briefly and without heat, so there is a record of what was asked and what was answered. | | | |
| 44 | refused[2] | That record matters later, whatever happens. | | | |
| 45 | refused[3] | A card that is not working is usually a card with too many targets, targets nobody can rate consistently, or nothing happening at home. | | | |
| 46 | refused[3] | Those are fixable, and worth fixing before concluding the approach has failed. | | | |
| 47 | refused[4] | A classroom tool is not the same thing as a formal support plan, and neither is the same thing as a clinical assessment. | | | |
| 48 | refused[4] | Which of the three you want, and how you get it, differs by country and often by district. | | | |

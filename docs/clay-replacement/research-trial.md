# Pana Leads research trial

**Keep 100 rows per run and 10 rows per claim.** Pana found 50 distinct companies, then returned one answer and one fit judgment for every company in four minutes. An independent check of the 89 linked pages found support for 95 answers. One verdict exceeded its evidence. Four answers said Not found.

| Task | Supported | Unsupported | Not found | Total |
| --- | ---: | ---: | ---: | ---: |
| WhatsApp integration | 46 | 0 | 4 | 50 |
| Customer fit | 49 | 1 | 0 | 50 |
| Both tasks | 95 | 1 | 4 | 100 |

Of the 96 substantive answers, 95 had support on the cited page (99% rounded). Counting every question, including the four gaps, the supported share was 95%. The misses and the sources are listed below. This test measures evidence for two product questions. It does not measure the people or email accuracy in the later pilot.

## Why these limits

Pana completed five consecutive search claims in 98 seconds. In the research phase one session delivered 100 judgments for 50 companies in 240 seconds. The entire research phase fit within a single ten-minute claim window on this sample. Even counting the search, approval pause, follow-up prompts and research, the last research result was ready less than ten minutes after starting a fresh chat.

This was a chat exercise before AI columns existed. Two questions about one company can share evidence. A column on 100 distinct companies could take longer. The 100-row limit is a maximum the person can authorize. Completion in one session depends on how much time remains and how hard the question is. Keep the five-row trial, save each batch as it finishes and allow the owner to resume the remaining rows.

## Company search

On December 24, 2026 we asked for 50 companies in a fresh staging chat. Pana created the table, showed five results and waited for approval. The Tables screen updated from zero to five without a manual refresh. After approval the same table showed a new search for 45.

| Search | Start UTC | End UTC | Saved | Claims | Saves | Searches on the web | Page requests | Failed requests |
| --- | --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| First five | 22:20:48.206 | 22:21:17.391 | 5 | 1 | 1 | 2 | 45 | 10 |
| Remaining 45 | 22:22:37.916 | 22:24:15.714 | 45 | 5 | 5 | 2 | 404 | 20 |
| Total | | | 50 | 6 | 6 | 4 | 449 | 30 |

The searches took 126.983 seconds of run time, or 207.508 seconds including approval. The first search took 29.185 seconds. Its 45 requests included repeats and six checks after saving the rows. Eight requests returned a missing page and two were blocked. All five saved sources opened. Pana used addresses to identify three US vendors in the first five. An address alone does not prove who buys the product.

We kept two borderline cases so the test would reflect the actual output. [Octadesk](https://www.octadesk.com/) describes its support channels in Portuguese. Pana checked its Brazilian location after saving the row. [Mercately](https://www.mercately.com/) emphasizes sales.

The remaining 45 took 97.798 seconds. Pana claimed work at 22:22:38, 22:23:14, 22:23:39, 22:23:40 and 22:23:59 UTC. It saved batches of 8, 10, 10, 10 and 7 at 22:23:14, 22:23:39, 22:23:40, 22:23:59 and 22:24:15 UTC. All 45 were accepted, with no duplicates or rejections. Pana counted 359 page requests for research and 45 to recheck the saved links. Of the 20 failed requests, 13 were blocked, six could not connect and one returned a missing page.

Pana classified 19 of the additional companies as serving Latin America and 26 as serving the US. For 25 of these 45 the basis was an address or office. We counted 50 distinct domains on the screen. The location checks and request counts come from Pana’s report.

## How we checked the answers

We used [the step 1 trial](https://github.com/juanelojga/pana-clay-replacement/issues/40) to test the work an AI or fit column would ask Pana to do. We ran it on the signed-in staging instance with Pana Leads 0.1.2 on Development (`1ccf492`). We used a new company table called `E2E 2026-12-24 22:20 UTC`.

The request covered vendors of customer support software serving the US or Latin America, including help desks, team inboxes and business messaging. We asked for public vendor sources in English or Spanish. The sample measures one market where vendors publish product details. It does not establish accuracy for less public questions like who buys a product.

For each company we asked two questions in chat before implementing AI columns.

- **Plain question.** Does the company offer a WhatsApp integration for its product? A contact button on the vendor's own site does not establish an integration. A negative answer needs explicit evidence.
- **Ideal customer.** A vendor that sells a shared multichannel inbox for customer service teams. Fit needs at least two channels handled together by a team. Maybe needs evidence of a related feature but incomplete evidence for this combination. A negative fit verdict needs explicit evidence against it.

For both, missing evidence means **Not found**. Each answer is judged against its own linked page. A page that does not support the answer, redirects to unrelated material or cannot be independently read counts as unsupported. A broken citation does not turn into Not found. This is a check of the source supplied by Pana. The two answers for a company can have different verdicts even when they cite the same page.

## Research time and usage

Pana started at 22:25:27 UTC and finished at 22:29:27 UTC. It read the same 50 companies in five batches of ten and returned the results in chat. We matched the 50 domains, in order, to the rows in the installed trick. The first page reads for each batch took 8.1, 9.4, 4.2, 6.5 and 11.2 seconds. Those figures exclude follow-up reads, evaluation and final checks. The full 240 seconds is the useful comparison for a run.

| Phase | Web searches | Page requests | Failed requests | Paid lookups |
| --- | ---: | ---: | ---: | ---: |
| Company search | 4 | 449 | 30 | 0 |
| Question and fit | 8 | 426 | 67 | 0 |
| Total | 12 | 875 | 97 | 0 |

These are Pana’s counts for this trial. The 426 research requests include a repeat check of all 89 citations. Pana reported 63 missing pages, many from trying likely URLs, and four blocked requests. Our independent checks are separate. No per-trial token count or model charge was available. The zero cost shown in Leads covers paid providers only. We used no paid provider, sent no outreach and left the paid ten-company trace out.

Pana returned 46 Yes answers and four Not found answers. The fit results were 44 Fit, three Maybe and three No fit. We opened all supplied URLs and repeated four checks in a browser when the first read was incomplete or ambiguous. The one unsupported verdict was [SupportBee](https://supportbee.com/blog/10-best-help-scout-alternatives-for-small-teams). Its description confirms that chat and phone require integrations. This alone does not establish that the team cannot handle multiple channels in one place. The question did not require native channels. A qualified answer would have been more appropriate.

## Delivery and session limits

**Observed in chat.** In the [separate five-company test](https://github.com/juanelojga/pana-clay-replacement/issues/36#issuecomment-8048013218), Pana reported the full message arriving at 22:16:50 UTC while it was working. It reported the same message in the trial runs at 22:20:48 and 22:22:37 UTC. All three runs started from chat. This confirms that the busy session received the text. We saw no interruption of a turn and did not measure the delay before Pana acted on a queued message.

> Pana Leads has research waiting. Call the pending_work query of com.juanelojga.leads and work through it.

**Confirmed from the host code.** A message sent while the owner is chatting queues behind the current turn. The [delivery and timeout rules](../backend.md#5-how-the-gui-and-the-agent-call-it) allow 15 minutes from session start. A wake during an active chat inherits its remaining time. A session may also stop after five minutes of silence on its first turn or two minutes on later turns. In-memory messages can be lost on restart. Save work before sending a wake and check pending work before claiming again.

## Source checks by company

The domain links to the saved company source. Each answer links to its own evidence. We checked all 50 rows in the installed trick. The Name and Domain cells had matching links and dates on every row. After preserving a copy of the results, we removed only this trial table and confirmed the empty Tables screen.

| Company domain | WhatsApp | Customer fit | Evidence check |
| --- | --- | --- | --- |
| [front.com](https://front.com/) | [Yes](https://front.com/integrations/whatsapp) · Supported | [Fit](https://front.com/product/omnichannel-support-inbox) · Supported | The integration connects WhatsApp. The shared workspace includes email, chat and SMS. |
| [kustomer.com](https://www.kustomer.com/) | [Yes](https://www.kustomer.com/integrations/whatsapp/) · Supported | [Fit](https://www.kustomer.com/integrations/whatsapp/) · Supported | WhatsApp Business joins a cross-channel timeline for agents. |
| [gladly.ai](https://www.gladly.ai/about-us/) | [Yes](https://help.gladly.com/docs/whatsapp) · Supported | [Fit](https://www.gladly.ai/channels/) · Supported | The live guide explains how to connect a Business account. The channel page combines chat, email and voice. |
| [octadesk.com](https://www.octadesk.com/) | [Yes](https://www.octadesk.com/integracoes) · Supported | [Fit](https://www.octadesk.com/integracoes) · Supported | The Portuguese page describes the official API and one screen for several networks and chat. |
| [mercately.com](https://www.mercately.com/) | [Yes](https://www.mercately.com/productos-whatsapp) · Supported | [Fit](https://www.mercately.com/es/contact-center-whatsapp) · Supported | The API supports multiple agents. The contact center combines conversations for the team. |
| [treble.ai](https://treble.ai/en/about-us/) | [Yes](https://treble.ai/en/whatsapp-api/) · Supported | [No fit](https://treble.ai/en/platform/) · Supported | The product page explicitly describes one channel, WhatsApp, even with a shared inbox. |
| [leadsales.io](https://leadsales.io/) | [Yes](https://leadsales.io/whatsapp-api/) · Supported | [Maybe](https://leadsales.io/) · Supported | The unified inbox covers three networks. The main use case is sales. |
| [cliengo.com](https://www.cliengo.com/) | [Yes](https://www.cliengo.com/inbox-cliengo-centraliza-conversaciones) · Supported | [Fit](https://www.cliengo.com/inbox-cliengo-centraliza-conversaciones) · Supported | One team panel combines WhatsApp, social messages and web chat. |
| [auronix.com](https://www.auronix.com/contactanos) | [Yes](https://www.auronix.com/canales/whatsapp) · Supported | [Fit](https://www.auronix.com/productos/auronix/chat) · Supported | The business integration and shared service console cover several channels. |
| [adereso.ai](https://adereso.ai/contacto) | [Yes](https://adereso.ai/whatsapp-business-api) · Supported | [Fit](https://adereso.ai/) · Supported | The help desk handles WhatsApp, email and Instagram in one ticket history. |
| [chattigo.com](https://chattigo.com/en/) | [Yes](https://chattigo.com/en/whatsapp-business/) · Supported | [Fit](https://chattigo.com/en/) · Supported | The official API and the service inbox cover social channels and human agents. |
| [wisecx.com](https://wisecx.com/) | [Yes](https://wisecx.com/soluciones/power-inbox) · Supported | [Fit](https://wisecx.com/soluciones/power-inbox) · Supported | One team queue spans WhatsApp, social messages and email. |
| [callbell.eu](https://www.callbell.eu/es/) | [Yes](https://www.callbell.eu/en/whatsapp-crm-platform/) · Supported | [Fit](https://www.callbell.eu/en/) · Supported | A team can manage WhatsApp, Messenger and Instagram chats together. |
| [yoizen.com](https://yoizen.com/contacto) | [Yes](https://yoizen.com/yoizen-cx-suite/canales/ia-para-ventas-por-whatsapp) · Supported | [Fit](https://yoizen.com/yoizen-cx-suite) · Supported | Yoizen automates WhatsApp conversations. Its suite routes several channels to agents on one screen. |
| [chat2desk.mx](https://chat2desk.mx/sobre-nosotros/) | [Yes](https://chat2desk.mx/whatsapp-business-api/) · Supported | [Fit](https://chat2desk.mx/) · Supported | The official API connects to a shared messaging console for customer service. |
| [s1gateway.com](https://s1gateway.com/eng/about-us/) | [Yes](https://s1gateway.com/eng/s1-gateway-eng/) · Supported | [Fit](https://s1gateway.com/eng/) · Supported | WhatsApp appears in the channel list. The platform centralizes customer conversations. |
| [wolkvox.com](https://www.wolkvox.com/compania/acerca-de-nosotros) | [Yes](https://www.wolkvox.com/products/whatsapp-conversations) · Supported | [Fit](https://www.wolkvox.com/) · Supported | WhatsApp Business has agent support. One queue combines email, web chat and social messages. |
| [asisteclick.com](https://asisteclick.com/terms/) | [Yes](https://asisteclick.com/whatsapp/) · Supported | [Fit](https://asisteclick.com/) · Supported | A single agent inbox accepts WhatsApp, email and web chat. |
| [respond.io](https://respond.io/es/about) | [Yes](https://respond.io/whatsapp-business-api) · Supported | [Fit](https://respond.io/team-inbox) · Supported | The official API and inbox assign WhatsApp and social conversations to team members. |
| [happyfox.com](https://www.happyfox.com/about-happyfox/) | [Yes](https://www.happyfox.com/helpdesk/integrations/whatsapp/) · Supported | [Fit](https://www.happyfox.com/) · Supported | Twilio connects WhatsApp to the help desk. Email, phone and social requests share a queue. |
| [intercom.com](https://www.intercom.com/legal/privacy) | [Yes](https://www.intercom.com/helpdesk/omnichannel) · Supported | [Fit](https://www.intercom.com/helpdesk/inbox) · Supported | Agents receive WhatsApp, email, calls and chats in one support inbox. |
| [reamaze.com](https://www.reamaze.com/) | [Yes](https://www.reamaze.com/integrations/whatsapp) · Supported | [Fit](https://www.reamaze.com/products/inbox) · Supported | The integration uses Twilio. A shared support queue combines email and social channels. |
| [livehelpnow.net](https://livehelpnow.net/company) | [Yes](https://livehelpnow.net/integrations) · Supported | [Fit](https://livehelpnow.net/) · Supported | The integrations directory lists WhatsApp. Agents work across messaging and email in one workspace. |
| [teamsupport.com](https://www.teamsupport.com/about/) | [Yes](https://www.teamsupport.com/pricing-chat/) · Supported | [Maybe](https://www.teamsupport.com/omnichannel-customer-support/) · Supported | WhatsApp is a paid line item. Several service channels are named across two platforms. |
| [desk365.io](https://www.desk365.io/contact/) | Not found | [Fit](https://www.desk365.io/) · Supported | Microsoft Teams, email and portal requests feed the same ticket inbox. |
| [supportbee.com](https://supportbee.com/contact) | Not found | [No fit](https://supportbee.com/blog/10-best-help-scout-alternatives-for-small-teams) · Unsupported | The live article confirms chat and phone via integrations. That does not rule out handling two channels together. |
| [helpwise.io](https://helpwise.io/about) | [Yes](https://helpwise.io/features/whatsapp-team-inbox) · Supported | [Fit](https://helpwise.io/) · Supported | The WhatsApp team inbox and wider service platform cover chat, email and social channels. |
| [keeping.com](https://www.keeping.com/about/) | Not found | [No fit](https://www.keeping.com/content/gmail-as-help-desk/) · Supported | The vendor explicitly limits the product to email inside Gmail. |
| [usepylon.com](https://www.usepylon.com/about) | [Yes](https://www.usepylon.com/integrations/whatsapp) · Supported | [Fit](https://www.usepylon.com/) · Supported | Agents use one ticketing and account context across Slack, email, chat and phone. |
| [thena.ai](https://www.thena.ai/contact-us) | Not found | [Fit](https://www.thena.ai/) · Supported | Thena unifies Slack, email and chat requests into a single team workflow. |
| [freshworks.com](https://www.freshworks.com/contact/) | [Yes](https://support.freshdesk.com/support/solutions/articles/238137-connect-your-whatsapp-number-with-freshdesk) · Supported | [Fit](https://www.freshworks.com/freshdesk/omni/agent-workspace/) · Supported | The setup guide connects a number. Agents share tickets, channel history and a workspace. |
| [hubspot.com](https://www.hubspot.com/company/contact) | [Yes](https://www.hubspot.com/products/whatsapp-integration) · Supported | [Fit](https://www.hubspot.com/products/service/help-desk) · Supported | A Business account connects to HubSpot. The help desk covers phone, chat, SMS and email together. |
| [bolddesk.com](https://www.bolddesk.com/contact-us) | [Yes](https://www.bolddesk.com/integrations/whatsapp) · Supported | [Fit](https://www.bolddesk.com/omnichannel-customer-service) · Supported | The Cloud API integration and service inbox cover email, social messages and chat. |
| [zendesk.com](https://www.zendesk.com.mx/contact/) | [Yes](https://support.zendesk.com/hc/en-us/articles/4408842821786-Adding-WhatsApp-channels-to-the-Agent-Workspace) · Supported | [Fit](https://www.zendesk.com.mx/service/ticketing-system/) · Supported | The setup guide adds a WhatsApp channel. Agents can handle voice, mail and social tickets together. |
| [helpscout.com](https://www.helpscout.com/customers/) | [Yes](https://www.helpscout.com/help-desk-integration/) · Supported | [Fit](https://www.helpscout.com/inbox/) · Supported | The integration directory names WhatsApp. The team inbox combines mail, chat and calls. |
| [tidio.com](https://www.tidio.com/contact/) | [Yes](https://www.tidio.com/integrations/whatsapp/) · Supported | [Fit](https://www.tidio.com/) · Supported | WhatsApp automation and one shared queue for messages, chat and email are described. |
| [liveagent.com](https://www.liveagent.com/) | [Yes](https://www.liveagent.com/integrations/whatsapp/) · Supported | [Fit](https://www.liveagent.com/) · Supported | The WhatsApp integration creates tickets in a service inbox shared with calls and email. |
| [deskpro.com](https://www.deskpro.com/about) | [Yes](https://www.deskpro.com/platform/omnichannel) · Supported | [Fit](https://www.deskpro.com/) · Supported | The channel FAQ confirms WhatsApp. The help desk routes several channels into a team queue. |
| [text.com](https://www.text.com/contact/) | [Yes](https://www.text.com/features/inbox/) · Supported | [Fit](https://www.text.com/features/inbox/) · Supported | The team workspace combines WhatsApp, Messenger, SMS and web chats. |
| [heymarket.com](https://www.heymarket.com/privacy/) | [Yes](https://www.heymarket.com/integrations/) · Supported | [Fit](https://www.heymarket.com/) · Supported | The integration list covers WhatsApp. Team members can answer texts and email together. |
| [sprinklr.com](https://www.sprinklr.com/stories/telefonica/) | [Yes](https://www.sprinklr.com/products/customer-service/social-media-channels/) · Supported | [Fit](https://www.sprinklr.com/products/customer-service/omnichannel-routing/) · Supported | WhatsApp is on the channel list. The routing page explicitly describes one agent console. |
| [wati.io](https://www.wati.io/geo-mexico-es/criterios-para-comparar-plataformas-de-ventas-por-whatsapp-en) | [Yes](https://www.wati.io/developer/whatsapp-api/) · Supported | [Fit](https://www.wati.io/omnichannel-inbox/) · Supported | The messaging API and team inbox support social channels, web chat and email. |
| [sendpulse.com](https://sendpulse.com/latam/about) | [Yes](https://sendpulse.com/features/chatbot/whatsapp) · Supported | [Fit](https://sendpulse.com/solutions/omnichannel-inbox) · Supported | A Business API chatbot works alongside an inbox for social messages, email and SMS. |
| [gorgias.com](https://www.gorgias.com/customers) | [Yes](https://www.gorgias.com/) · Supported | [Fit](https://www.gorgias.com/) · Supported | The help desk brings WhatsApp, email, chat, SMS and social messages together. |
| [missiveapp.com](https://missiveapp.com/customers) | [Yes](https://missiveapp.com/docs/core-features/connected-accounts/other-channels/whatsapp) · Supported | [Fit](https://missiveapp.com/docs/core-features/team-inboxes) · Supported | The connection guide and team inbox documentation cover WhatsApp, email and live chat. |
| [birdeye.com](https://birdeye.com/contactus/) | [Yes](https://support.birdeye.com/en/articles/12654751-how-to-set-up-whatsapp-in-birdeye) · Supported | [Maybe](https://support.birdeye.com/en/articles/12653044-types-of-messages-within-birdeye-inbox) · Supported | Setup is documented. The inbox covers multiple channels but the article gives little detail on team assignment. |
| [kapture.cx](https://www.kapture.cx/contact/) | [Yes](https://www.kapture.cx/conversational-ai-chatbot/whatsapp-chatbot/) · Supported | [Fit](https://www.kapture.cx/self-serve/omnichannel-experience/) · Supported | The WhatsApp chatbot and shared service interface cover messaging, email and chat. |
| [whaticket.com](https://whaticket.com/quienes-somos/) | [Yes](https://whaticket.com/crm-whatsapp/) · Supported | [Fit](https://whaticket.com/) · Supported | The CRM supports the WhatsApp API. The homepage describes agents handling several channels together. |
| [infobip.com](https://www.infobip.com/policies/privacy-notice) | [Yes](https://www.infobip.com/whatsapp-business) · Supported | [Fit](https://www.infobip.com/agentos/cloud-contact-center-platform) · Supported | The business messaging platform connects WhatsApp. One agent interface handles messages, calls and email. |
| [nextiva.com](https://www.nextiva.com/company/contact) | [Yes](https://www.nextiva.com/products/messaging-inbox) · Supported | [Fit](https://www.nextiva.com/products/messaging-inbox) · Supported | The messaging inbox combines WhatsApp and several social and in-app chat channels. |

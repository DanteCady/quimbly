import type { DriveStep } from "driver.js";

export function getDashboardTourSteps(
  planName: string,
  leadCapture: boolean
): DriveStep[] {
  const leadsStep: DriveStep = {
    element: "[data-tour='nav-leads']",
    popover: {
      title: "Capture leads",
      description: leadCapture
        ? "When visitors ask for a human or leave contact info, leads show up here."
        : "Upgrade to Pro to capture visitor emails and phone numbers from your chatbot.",
      side: "right",
      align: "start",
    },
  };

  return [
    {
      popover: {
        title: "Welcome to Quimbly",
        description:
          "You’re in the dashboard — your home base for building, publishing, and monitoring website chatbots. This quick tour shows where to start.",
        side: "over",
        align: "center",
      },
    },
    {
      element: "[data-tour='dashboard-welcome']",
      popover: {
        title: "Your command center",
        description:
          "Check activity at a glance and jump back here anytime from the sidebar.",
        side: "bottom",
        align: "start",
      },
    },
    {
      element: "[data-tour='new-chatbot']",
      popover: {
        title: "Create your first chatbot",
        description:
          "Start here. You’ll train the bot on your site, FAQs, and business info — then embed it with one script tag.",
        side: "bottom",
        align: "end",
      },
    },
    {
      element: "[data-tour='setup-checklist']",
      popover: {
        title: "Follow the checklist",
        description:
          "These three steps take you from zero to live: create a bot, add knowledge, embed on your site.",
        side: "left",
        align: "start",
      },
    },
    {
      element: "[data-tour='dashboard-stats']",
      popover: {
        title: "Track usage and limits",
        description:
          "Monitor chatbots, monthly messages, leads, and your plan. Upgrade when you need more capacity.",
        side: "top",
        align: "center",
      },
    },
    {
      element: "[data-tour='nav-chatbots']",
      popover: {
        title: "Manage chatbots",
        description:
          "Edit bots, open the builder, copy embed code, and publish when you’re ready.",
        side: "right",
        align: "start",
      },
    },
    leadsStep,
    {
      element: "[data-tour='plan-summary']",
      popover: {
        title: `You’re on ${planName}`,
        description:
          "See your plan anytime and upgrade from Billing when you need more bots, messages, or features.",
        side: "right",
        align: "end",
        doneBtnText: "Got it — let’s build",
      },
    },
  ];
}

// COMPLETE SCRIPT FILE - calls every test file in the "tests" folder (one .spec.js per test).
// (Playwright does not allow a .spec.js file to import other .spec.js files, so this is a small runner instead.)
//
// Run everything:                 npm test
//                           or:   node "All the tests/Run_Complete_Suite.js"
// Extra Playwright flags work:    npm test -- --headed
//
// Run ONE test file in a single line (no runner needed):
//     npx playwright test Checkboxes
// Run one test by its title:
//     npx playwright test -g "Checkboxes"

import { spawnSync } from "child_process";

const tests = [
  "Add_Remove_Elements",
  "Broken_Images_Response_Code",
  "Broken_Images_Attribute_Check",
  "Checkboxes",
  "Context_Menu",
  "Disappearing_Elements",
  "Drag_and_Drop",
  "Dropdown_List",
  "Entry_Ad_Looping",
  "Exit_Intent_Simple",
  "Exit_Intent_Looping",
  "File_Download",
  "File_Upload_With_fileChooser",
  "File_Upload_With_inputFiles",
  "Floating_Menu_With_Single_Menu_Assert",
  "Floating_Menu_With_Array_Menu_Assert",
  "Floating_Menu_With_Manual_Scrolling_Array_Asserts",
  "Forgot_Password",
  "Form_Authentication",
  "Geolocation",
  "Horizontal_Slider",
  "Hovers",
  "Infinite_Scroll_Looping_With_scrollIntoView",
  "Infinite_Scroll_Looping_With_Mouse_Wheel",
  "Inputs",
  "JQuery_UI_Menus",
  "JavaScript_Alert_Confirm_Cancel_and_Prompt",
  "JavaScript_onload_event_error",
  "Keyboard_presses",
  "Large_Deep_DOM",
  "Multiple_Windows",
  "Notification_Messages",
  "Redirect_Link",
  "Redirect_Link_Looping",
  "Shadow_DOM",
  "Shifting_Content",
  "Basic_Auth",
];

// Playwright treats these as file-name filters, so the bare names are enough (no paths with spaces needed)
const files = tests.map((name) => `${name}.spec.js`);
const extraArgs = process.argv.slice(2);

const quote = (arg) => '"' + arg.replace(/"/g, '\\"') + '"'; // file names contain spaces, flags may contain | etc.
const result = spawnSync(
  ["npx", "playwright", "test", ...files, ...extraArgs]
    .map((a, i) => (i < 3 ? a : quote(a)))
    .join(" "),
  { stdio: "inherit", shell: true },
);
process.exit(result.status ?? 1);

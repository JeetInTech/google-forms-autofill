// Predefined user data - Update these details with your own information
const USER_DATA = {
    name: "Sangramjeet Ghosh",
    email: "sangramjeet47@gmail.com",
    college_email: "2211cs020457@mallareddyuniversity.ac.in",
    phone: "9059150937",
    whatsapp: "9059150937",
    college: "Malla Reddy University",
    college_id: "2211CS020457",
    roll_number: "2211CS020457",
    branch: "Computer Science and Engineering (AIML)",
    year: "Final Year",
    cgpa: "8",
    linkedin: "https://www.linkedin.com/in/sangramjeetghosh/",
    github: "https://github.com/JeetInTech",
    portfolio: "https://sangramjeet.me/",
    gender: "Male",
    domain: ["Artificial Intelligence", "Machine Learning", "AI", "Web Development"]
};

// Map keywords to standard data (keys should be lowercase)
const FIELD_MAPPINGS = [
    // Specific Emails
    { keys: ["college email", "university email", "student email", "institutional email", "institute mail", "academics email"], value: USER_DATA.college_email },
    { keys: ["personal email", "email address", "email id", "e-mail", "mail address"], value: USER_DATA.email },
    
    // Contact
    { keys: ["whatsapp", "whatsapp number"], value: USER_DATA.whatsapp },
    { keys: ["phone", "mobile", "contact", "cell number", "contact number", "phone number"], value: USER_DATA.phone },
    
    // Education & Academic Details (Must go before general Name fallbacks)
    { keys: ["college", "university", "institute", "institution name", "college name"], value: USER_DATA.college },
    { keys: ["roll no", "roll number", "hall ticket no"], value: USER_DATA.roll_number },
    { keys: ["college id", "student id", "registration no", "uid", "prn", "enrollment number", "id number"], value: USER_DATA.college_id },
    { keys: ["branch", "department", "depatment", "stream", "major", "specialization", "course"], value: ["cse", "cse it", "computer science", USER_DATA.branch] },
    { keys: ["year", "current year", "year of study", "batch", "passing year"], value: ["4th year", "fourth year", USER_DATA.year] },
    { keys: ["cgpa", "gpa", "percentage", "score", "grade", "aggregate"], value: USER_DATA.cgpa },
    
    // Domains
    { keys: ["domain", "interested domain", "area of interest", "technologies", "technology"], value: USER_DATA.domain },

    // Links & Socials
    { keys: ["linkedin", "linked in", "linkedin profile"], value: USER_DATA.linkedin },
    { keys: ["github", "git hub", "github profile"], value: USER_DATA.github },
    { keys: ["portfolio", "website", "personal site", "personal website"], value: USER_DATA.portfolio },
    
    // Demographics
    { keys: ["gender", "sex"], value: USER_DATA.gender },
    
    // --- GENERIC FALLBACKS ---
    // (These must remain at the bottom to prevent them from eagerly consuming specific fields like "college name")
    { keys: ["full name", "applicant name", "student name", "candidate name", "your name", "name of the candidate"], value: USER_DATA.name },
    { keys: ["name", "first name", "last name"], value: USER_DATA.name },
    { keys: ["email", "mail"], value: USER_DATA.email }
];

// --- UTILITY FUNCTIONS ---

// Normalize helper text by removing special chars and excessive whitespace
const normalize = (str) => {
    return str.toLowerCase().replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim();
};

const getMappingForField = (questionText) => {
    const normalizedQuestion = normalize(questionText);
    for (let mapping of FIELD_MAPPINGS) {
        let matched = mapping.keys.some(key => {
            return normalizedQuestion.includes(" " + key + " ") || 
                   normalizedQuestion.startsWith(key + " ") || 
                   normalizedQuestion.endsWith(" " + key) ||
                   normalizedQuestion === key;
        });
        if (matched) return mapping;
    }
    return null;
};

// Check if an option text matches our target value (handling arrays for multiple valid values like domain/year)
const isValueMatch = (optionText, targetValue) => {
    const opt = normalize(optionText);
    if (!opt) return false;
    
    // Ensure targetValue is an array to iterate through potential matches
    const targets = Array.isArray(targetValue) ? targetValue : [targetValue];
    
    return targets.some(target => {
        const val = normalize(target);
        if (!val) return false;
        
        // Exact match, partial match, or reversed partial (e.g. 'Artificial Intelligence' includes 'AI')
        const strictInclusion = val.length > 2 && (val.includes(" " + opt + " ") || val.startsWith(opt + " ") || val.endsWith(" " + opt));
        return opt === val || opt.includes(val) || strictInclusion;
    });
};

const getQuestionText = (container) => {
    const headings = container.querySelectorAll('div[role="heading"], span.M7eMe, div.M7eMe');
    if (headings.length > 0) {
        return Array.from(headings).map(h => h.innerText).join(" ");
    }
    return container.innerText;
};

const findContainer = (el) => {
    let container = el.closest('div[role="listitem"]');
    if (!container) container = el.parentElement?.parentElement?.parentElement?.parentElement;
    return container;
};

// Function to safely dispatch events so complex frontend frameworks recognize the change 
function fillInput(element, value) {
    if (!element) return;
    
    element.focus();
    element.value = value;
    
    // Workaround to bypass framework value masking
    const nativeInputValueSetter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value")?.set;
    if (nativeInputValueSetter && element.tagName.toLowerCase() === 'input') {
        nativeInputValueSetter.call(element, value);
    }
    const nativeTextAreaValueSetter = Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, "value")?.set;
    if (nativeTextAreaValueSetter && element.tagName.toLowerCase() === 'textarea') {
         nativeTextAreaValueSetter.call(element, value);
    }

    element.dispatchEvent(new Event('input', { bubbles: true }));
    element.dispatchEvent(new Event('change', { bubbles: true }));
    element.blur();
}


// --- CORE LOGIC MODULES ---

function fillTextFields() {
    let count = 0;
    const textInputs = document.querySelectorAll('input[type="text"], input[type="email"], input[type="url"], input[type="number"], textarea');
    
    textInputs.forEach(input => {
        let container = findContainer(input);
        if (container) {
            const questionText = getQuestionText(container);
            const mapping = getMappingForField(questionText);
            
            if (mapping) {
                // If the mapped value is an array, pick the clearest standard text (usually the last element is the cleanest definition)
                let valToFill = Array.isArray(mapping.value) ? mapping.value[mapping.value.length - 1] : mapping.value;
                fillInput(input, valToFill);
                count++;
            } else {
                console.warn(`QuickFill [Text]: Skipped unmatched field -> "${questionText}"`);
            }
        }
    });
    return count;
}

function selectRadioOptions() {
    let count = 0;
    const radioGroups = document.querySelectorAll('div[role="radiogroup"]');
    
    radioGroups.forEach(group => {
        let container = findContainer(group);
        if (container) {
            const questionText = getQuestionText(container);
            const mapping = getMappingForField(questionText);
            
            if (mapping) {
                const options = group.querySelectorAll('div[role="radio"]');
                let clicked = false;
                for (let option of options) {
                    const optionText = option.innerText || option.getAttribute('aria-label') || "";
                    if (isValueMatch(optionText, mapping.value)) {
                        option.click();
                        count++;
                        clicked = true;
                        break; // Only one radio can be selected
                    }
                }
                if (!clicked) console.warn(`QuickFill [Radio]: Value not found in options for -> "${questionText}"`);
            } else {
                console.warn(`QuickFill [Radio]: Skipped unmatched field -> "${questionText}"`);
            }
        }
    });
    return count;
}

function selectCheckboxOptions() {
    let count = 0;
    // Checkboxes operate somewhat independently but are usually grouped per Question container.
    const allContainers = document.querySelectorAll('div[role="listitem"]');
    
    allContainers.forEach(container => {
        const checkboxes = container.querySelectorAll('div[role="checkbox"]');
        if (checkboxes.length > 0) {
            const questionText = getQuestionText(container);
            const mapping = getMappingForField(questionText);
            
            if (mapping) {
                let matchFound = false;
                checkboxes.forEach(checkbox => {
                    const optionText = checkbox.innerText || checkbox.getAttribute('aria-label') || "";
                    if (isValueMatch(optionText, mapping.value)) {
                        // Ensure it's not already checked to avoid un-checking it
                        if (checkbox.getAttribute('aria-checked') !== 'true') {
                            checkbox.click();
                            count++;
                        }
                        matchFound = true;
                    }
                });
                if (!matchFound) console.warn(`QuickFill [Checkbox]: Values not found in options for -> "${questionText}"`);
            } else {
                console.warn(`QuickFill [Checkbox]: Skipped unmatched field -> "${questionText}"`);
            }
        }
    });
    return count;
}

async function selectDropdownOptions() {
    let count = 0;
    const listboxes = document.querySelectorAll('div[role="listbox"]');
    
    for (const dropdown of listboxes) {
        let container = findContainer(dropdown);
        if (container) {
            const questionText = getQuestionText(container);
            const mapping = getMappingForField(questionText);
            
            if (mapping) {
                // Dropdowns in Google Forms require async flows (click -> wait -> click option -> wait)
                const filled = await new Promise((resolve) => {
                    // Click to expand the dropdown
                    dropdown.click();
                    
                    setTimeout(() => {
                        const allOptions = document.querySelectorAll('div[role="option"]');
                        let clicked = false;
                        
                        allOptions.forEach(option => {
                            const optionText = option.innerText || option.getAttribute('data-value') || "";
                            // Make sure we only click the appropriate option and it actually belongs to the open dropdown
                            if (optionText && isValueMatch(optionText, mapping.value) && !clicked) {
                                // Google dropdown options sometimes need a slight delay before registering clicks
                                setTimeout(() => { 
                                    option.click(); 
                                    resolve(1); 
                                }, 150);
                                clicked = true;
                            }
                        });
                        
                        // If no valid option was found, close the dropdown by clicking the body
                        if (!clicked) {
                            try { document.body.click(); } catch(e) {}
                            console.warn(`QuickFill [Dropdown]: Value not found in options for -> "${questionText}"`);
                            resolve(0);
                        }
                    }, 400); // Wait for the dropdown animation to finish and render options to the DOM
                });
                
                count += filled;
                // Small delay between each dropdown operation to let the DOM settle before opening the next
                await new Promise(r => setTimeout(r, 300));

            } else {
                console.warn(`QuickFill [Dropdown]: Skipped unmatched field -> "${questionText}"`);
            }
        }
    }
    
    return count;
}

async function fillGoogleForm() {
    if (document.readyState !== 'complete') {
        console.log("QuickFill: Waiting for page to fully load...");
        await new Promise(resolve => window.addEventListener('load', resolve));
    }
    
    console.log("QuickFill: Auto-filling Google Form...");
    let totalFilled = 0;
    
    // 1. Fill static elements
    totalFilled += fillTextFields();
    totalFilled += selectRadioOptions();
    totalFilled += selectCheckboxOptions();
    
    // 2. Handle tricky async Dropdowns sequentially
    totalFilled += await selectDropdownOptions();

    console.log(`QuickFill: Complete. Total fields attempted to be filled: ${totalFilled}`);
    return totalFilled;
}

// Listen for the popup's message execution request
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action === "fill_form") {
        fillGoogleForm().then(count => {
            sendResponse({status: "success", count: count});
        }).catch(err => {
            console.error("QuickFill Error:", err);
            sendResponse({status: "error"});
        });
        return true; // Return true to indicate we will sendResponse asynchronously
    }
});

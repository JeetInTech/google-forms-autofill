document.addEventListener('DOMContentLoaded', () => {
    const fillBtn = document.getElementById('fillBtn');
    const statusDiv = document.getElementById('status');
    
    fillBtn.addEventListener('click', () => {
        // Query the current active tab
        chrome.tabs.query({active: true, currentWindow: true}, (tabs) => {
            const activeTab = tabs[0];
            
            // Check if the URL is Google Forms
            if (activeTab.url && activeTab.url.includes("docs.google.com/forms")) {
                statusDiv.style.color = "#ff8c00"; // Orange AI theme scanning
                statusDiv.innerText = "Scanning and Filling...";
                
                // Send message to content script
                chrome.tabs.sendMessage(activeTab.id, {action: "fill_form"}, (response) => {
                    // Check if content script received the message
                    if (chrome.runtime.lastError) {
                        // Suppressing console warning so Chrome doesn't flag it as an extension error
                        // console.log("Content script not responding. Attempting to inject.");
                        
                        // Content script might not be injected due to extension reload or navigation
                        chrome.scripting.executeScript({
                            target: {tabId: activeTab.id},
                            files: ['content.js']
                        }, () => {
                            if (chrome.runtime.lastError) {
                                statusDiv.style.color = "#ff4a4a"; // Red error
                                statusDiv.innerText = "Refresh the page to use QuickFill.";
                                return;
                            }
                            // Retry sending the message after injection
                            chrome.tabs.sendMessage(activeTab.id, {action: "fill_form"}, (response) => {
                                handleSuccess(response, statusDiv);
                            });
                        });
                    } else {
                        handleSuccess(response, statusDiv);
                    }
                });
            } else {
                statusDiv.style.color = "#ff4a4a"; // Red error
                statusDiv.innerText = "Please open a Google Forms page.";
            }
        });
    });

    function handleSuccess(response, statusDiv) {
        if (response && response.status === "success") {
            statusDiv.style.color = "#3fb950"; // Emerald Green dark
            statusDiv.innerText = `Filled ${response.count} matching fields!`;
            
            fillBtn.innerText = "Form Auto-Filled";
            fillBtn.style.background = "linear-gradient(135deg, #238636 0%, #2ea043 100%)"; // Success Green Gradient
            fillBtn.style.boxShadow = "0 4px 15px rgba(46, 160, 67, 0.4)";
            
            // Revert Button and Status after 3 seconds
            setTimeout(() => {
                statusDiv.innerText = "";
                fillBtn.innerText = "Auto-Fill Now";
                fillBtn.style.background = "linear-gradient(135deg, #ff7b00 0%, #e65c00 100%)"; // Original Orange
                fillBtn.style.boxShadow = "0 4px 15px rgba(230, 92, 0, 0.4)";
            }, 3000);
        } else {
            statusDiv.style.color = "#ff4a4a";
            statusDiv.innerText = "Error filling form.";
        }
    }
});

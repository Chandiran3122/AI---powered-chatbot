 document.addEventListener('DOMContentLoaded', () => {
            const itineraryTab = document.getElementById('tab-itinerary');
            const chatbotTab = document.getElementById('tab-chatbot');
            const itinerarySection = document.getElementById('itinerary-section');
            const chatbotSection = document.getElementById('chatbot-section');
            const generateBtn = document.getElementById('generate-itinerary-btn');
            const itineraryOutput = document.getElementById('itinerary-output');
            const chatContainer = document.getElementById('chat-container');
            const chatInput = document.getElementById('chat-input');
            const sendBtn = document.getElementById('send-chat-btn');
            const languageSelect = document.getElementById('language-select');

            // --- Tab Switching Logic ---
            itineraryTab.addEventListener('click', () => {
                itineraryTab.classList.add('active');
                chatbotTab.classList.remove('active');
                itinerarySection.classList.remove('hidden');
                chatbotSection.classList.add('hidden');
            });

            chatbotTab.addEventListener('click', () => {
                chatbotTab.classList.add('active');
                itineraryTab.classList.remove('active');
                chatbotSection.classList.remove('hidden');
                itinerarySection.classList.add('hidden');
            });

            // --- Itinerary Planner Logic ---
            generateBtn.addEventListener('click', async () => {
                const interests = document.getElementById('interests').value;
                const duration = document.getElementById('duration').value;
                const budget = document.getElementById('budget').value;
                
                if (!interests || !duration) {
                    itineraryOutput.innerHTML = '<span class="text-red-400">Please provide your interests and duration.</span>';
                    return;
                }

                itineraryOutput.innerHTML = `
                    <div class="flex items-center justify-center h-full text-gray-400 text-xl">
                        Generating your personalized itinerary<span class="loading-dots"></span>
                    </div>
                `;

                const systemPrompt = "You are a world-class travel planner for Jharkhand, India. You specialize in creating personalized, detailed, and realistic itineraries. Based on the user's preferences, generate a detailed travel plan, including daily activities, recommended places to visit, and a general suggestion for lodging and food. Include a short introduction and conclusion. Do not mention that you are an AI model. The response must be a self-contained itinerary document.";
                const userQuery = `Create a ${duration}-day itinerary for a tourist visiting Jharkhand. My interests are ${interests} and my budget is ${budget}. Please include specific places and a logical flow.`;

                const payload = {
                    contents: [{ parts: [{ text: userQuery }] }],
                    tools: [{ "google_search": {} }],
                    systemInstruction: {
                        parts: [{ text: systemPrompt }]
                    },
                };
                
                const apiKey = "AIzaSyCD3CT2RZwwg10-UwAg2Q_xxyl36oy0WTU";
                const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-05-20:generateContent?key=${apiKey}`;

                try {
                    const response = await fetch(apiUrl, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify(payload)
                    });
                    const result = await response.json();
                    
                    const text = result?.candidates?.[0]?.content?.parts?.[0]?.text || "Sorry, I couldn't generate an itinerary at this time. Please try again.";
                    itineraryOutput.textContent = text;
                } catch (error) {
                    console.error('API Error:', error);
                    itineraryOutput.innerHTML = `<span class="text-red-400">An error occurred while generating the itinerary. Please try again later.</span>`;
                }
            });

            // --- Chatbot Logic ---
            const sendMessage = async () => {
                const userMessage = chatInput.value.trim();
                if (!userMessage) return;

                const language = languageSelect.value;
                
                // Add user message to chat history
                const userDiv = document.createElement('div');
                userDiv.className = 'message user-message self-end';
                userDiv.textContent = userMessage;
                chatContainer.appendChild(userDiv);
                
                chatInput.value = '';

                // Add loading indicator for bot message
                const botLoadingDiv = document.createElement('div');
                botLoadingDiv.className = 'message bot-message self-start';
                botLoadingDiv.innerHTML = '<span class="loading-dots">Typing</span>';
                chatContainer.appendChild(botLoadingDiv);
                chatContainer.scrollTop = chatContainer.scrollHeight;

                const systemPrompt = `You are a helpful and friendly multilingual tourism assistant for Jharkhand, India. Respond to the user's questions about Jharkhand in the language specified by the user's language code. The language code is ${language}. You must not mention you are an AI model. Keep your responses concise and helpful.`;
                const userQuery = userMessage;

                const payload = {
                    contents: [{ parts: [{ text: userQuery }] }],
                    tools: [{ "google_search": {} }],
                    systemInstruction: {
                        parts: [{ text: systemPrompt }]
                    },
                };

                const apiKey = "AIzaSyCD3CT2RZwwg10-UwAg2Q_xxyl36oy0WTU";
                const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-05-20:generateContent?key=${apiKey}`;

                try {
                    const response = await fetch(apiUrl, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify(payload)
                    });
                    const result = await response.json();
                    
                    const botResponse = result?.candidates?.[0]?.content?.parts?.[0]?.text || "Sorry, I am unable to process that request at the moment. Please try again.";
                    
                    // Remove loading indicator and add bot response
                    chatContainer.removeChild(botLoadingDiv);
                    const botDiv = document.createElement('div');
                    botDiv.className = 'message bot-message self-start';
                    botDiv.textContent = botResponse;
                    chatContainer.appendChild(botDiv);
                    chatContainer.scrollTop = chatContainer.scrollHeight;

                } catch (error) {
                    console.error('API Error:', error);
                    chatContainer.removeChild(botLoadingDiv);
                    const errorDiv = document.createElement('div');
                    errorDiv.className = 'message bot-message self-start text-red-400';
                    errorDiv.textContent = "Oops! Something went wrong. Please try again.";
                    chatContainer.appendChild(errorDiv);
                }
            };

            sendBtn.addEventListener('click', sendMessage);
            chatInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    sendMessage();
                }
            });
        });
/* =========================================================
   VENTUREIQ — DASHBOARD JAVASCRIPT
   Supabase-connected dynamic dashboard
========================================================= */

import { supabase } from "../config/supabase.js";
import {
    getFeatureActivityStorageKey,
    readFeatureActivities
} from "./feature-activity.js";


document.addEventListener("DOMContentLoaded", async () => {

    /* =====================================================
       ELEMENTS
    ===================================================== */

    const sidebar =
        document.getElementById("sidebar");

    const sidebarOverlay =
        document.getElementById("sidebarOverlay");

    const mobileMenu =
        document.getElementById("mobileMenu");

    const themeToggle =
        document.getElementById("themeToggle");

    const searchButton =
        document.getElementById("searchButton");

    const notificationButton =
        document.getElementById("notificationButton");

    const newIdeaButton =
        document.getElementById("newIdeaButton");

    const pageTitle =
        document.getElementById("pageTitle");

    const navItems =
        document.querySelectorAll(".nav-item");

    const quickActions =
        document.querySelectorAll(".quick-action");


    /* =====================================================
       GLOBAL USER
    ===================================================== */

    let currentUser = null;
    let featureActivities = [];
    let legacyActivities = [];


    /* =====================================================
       AUTHENTICATION
    ===================================================== */

    try {

        const {
            data: {
                session
            },
            error
        } = await supabase.auth.getSession();


        if (error) {

            console.error(
                "Unable to get logged-in user:",
                error
            );

            window.location.href =
                "login.html";

            return;
        }


        const user = session?.user;

        if (!user) {

            console.warn(
                "No logged-in user found."
            );

            window.location.href =
                "login.html";

            return;
        }


        currentUser = user;


        console.log(
            "Logged-in VentureIQ user:",
            currentUser
        );


        /* =================================================
           LOAD USER + DASHBOARD
        ================================================= */

        await loadDashboard();

        loadFeatureActivities();
        window.addEventListener("storage", handleFeatureActivityChange);
        window.addEventListener("ventureiq:feature-activity", handleFeatureActivityChange);


        /* =================================================
           REALTIME DATABASE UPDATES
        ================================================= */

        setupRealtimeUpdates();


    } catch (error) {

        console.error(
            "VentureIQ authentication error:",
            error
        );

        window.location.href =
            "login.html";

        return;
    }


    /* =====================================================
       LOAD COMPLETE DASHBOARD
    ===================================================== */

    async function loadDashboard() {

        if (!currentUser) {
            return;
        }


        try {

            await Promise.all([
                loadUserProfile(),
                loadIdeas(),
                loadAnalyses(),
                loadRoadmap(),
                loadActivities(),
                loadFeatureActivities()
            ]);


            console.log(
                "VentureIQ dashboard data loaded successfully."
            );


        } catch (error) {

            console.error(
                "Error loading VentureIQ dashboard:",
                error
            );

        }

    }


    /* =====================================================
       LOAD USER PROFILE
    ===================================================== */

    async function loadUserProfile() {

        const {
            data: profile,
            error
        } = await supabase
            .from("profiles")
            .select("full_name, role")
            .eq("id", currentUser.id)
            .maybeSingle();


        if (error) {

            console.error(
                "Profile loading error:",
                error
            );
        }


        const metadata =
            currentUser.user_metadata || {};


        const name =
            metadata.full_name ||
            profile?.full_name ||
            currentUser.email ||
            "Founder";


        const role =
            profile?.role ||
            "Founder";


        updateUserInformation(
            name,
            currentUser.email,
            role
        );

    }


    /* =====================================================
       UPDATE USER INFORMATION
    ===================================================== */

    function updateUserInformation(
        name,
        email,
        role
    ) {

        const userNameElements =
            document.querySelectorAll(
                ".sidebar-user .user-details strong, " +
                ".header-profile-info strong"
            );


        userNameElements.forEach(
            element => {

                element.textContent =
                    name;

            }
        );


        const roleElements =
            document.querySelectorAll(
                ".sidebar-user .user-details span, " +
                ".header-profile-info span"
            );


        roleElements.forEach(
            element => {

                element.textContent =
                    role;

            }
        );


        const welcomeParagraph =
            document.querySelector(
                ".welcome-copy p"
            );


        if (welcomeParagraph) {

            welcomeParagraph.textContent =
                `Welcome back, ${name}. Let's understand your ideas, discover opportunities and build your next move with confidence.`;

        }


        const avatars =
            document.querySelectorAll(
                ".user-avatar, .header-avatar"
            );


        const initials =
            getInitials(name);


        avatars.forEach(
            avatar => {

                avatar.textContent =
                    initials;

                if (email) {
                    avatar.title = email;
                }

            }
        );

    }


    /* =====================================================
       GET USER INITIALS
    ===================================================== */

    function getInitials(name) {

        if (!name) {
            return "U";
        }


        const words =
            name
                .trim()
                .split(/\s+/);


        if (words.length === 1) {

            return words[0]
                .charAt(0)
                .toUpperCase();

        }


        return (
            words[0].charAt(0) +
            words[words.length - 1].charAt(0)
        ).toUpperCase();

    }


    /* =====================================================
       LOAD IDEAS
    ===================================================== */

    async function loadIdeas() {

        const {
            data: ideas,
            error
        } = await supabase
            .from("ideas")
            .select("*")
            .eq("user_id", currentUser.id)
            .order("created_at", {
                ascending: false
            });


        if (error) {

            console.error(
                "Ideas loading error:",
                error
            );

            return;
        }


        const ideaList =
            ideas || [];


        /* =================================================
           IDEA COUNT
        ================================================= */

        const totalIdeas =
            ideaList.length;


        const activeIdeas =
            ideaList.filter(
                idea =>
                    idea.status === "active"
            ).length;


        updateIdeasCount(
            totalIdeas,
            activeIdeas
        );


        /* =================================================
           AVERAGE VIABILITY
        ================================================= */

        const viabilityValues =
            ideaList
                .map(
                    idea =>
                        Number(
                            idea.viability_score
                        )
                )
                .filter(
                    value =>
                        !Number.isNaN(value)
                );


        const averageViability =
            viabilityValues.length
                ? Math.round(
                    viabilityValues.reduce(
                        (sum, value) =>
                            sum + value,
                        0
                    ) /
                    viabilityValues.length
                )
                : 0;


        updateAverageViability(
            averageViability
        );


        /* =================================================
           LATEST IDEA
        ================================================= */

        const latestIdea =
            ideaList[0];


        if (latestIdea) {

            updateLatestIdea(
                latestIdea
            );

        } else {

            showNoIdeaState();

        }

    }


    /* =====================================================
       UPDATE IDEA COUNT CARD
    ===================================================== */

    function updateIdeasCount(
        total,
        active
    ) {

        const cards =
            document.querySelectorAll(
                ".overview-card"
            );


        const ideasCard =
            cards[0];


        if (!ideasCard) {
            return;
        }


        const value =
            ideasCard.querySelector(
                ".overview-value"
            );


        const small =
            ideasCard.querySelector(
                "small"
            );


        if (value) {

            value.textContent =
                total;

        }


        if (small) {

            small.textContent =
                `${active} idea${active === 1 ? "" : "s"} currently active`;

        }

    }


    /* =====================================================
       UPDATE AVERAGE VIABILITY
    ===================================================== */

    function updateAverageViability(
        score
    ) {

        const cards =
            document.querySelectorAll(
                ".overview-card"
            );


        const viabilityCard =
            cards[1];


        if (!viabilityCard) {
            return;
        }


        const value =
            viabilityCard.querySelector(
                ".overview-value"
            );


        const progress =
            viabilityCard.querySelector(
                ".mini-progress span"
            );


        const small =
            viabilityCard.querySelector(
                "small"
            );


        if (value) {

            value.innerHTML =
                `${score}<span>%</span>`;

        }


        if (progress) {

            progress.style.width =
                `${score}%`;

        }


        if (small) {

            if (score > 0) {

                small.textContent =
                    "Calculated from your analyzed ideas";

            } else {

                small.textContent =
                    "Analyze an idea to generate your score";

            }

        }

    }


    /* =====================================================
       UPDATE LATEST IDEA
    ===================================================== */

    function updateLatestIdea(
        idea
    ) {

        const ideaPanel =
            document.querySelector(
                ".idea-panel"
            );


        if (!ideaPanel) {
            return;
        }


        /* Idea title */

        const title =
            ideaPanel.querySelector(
                ".panel-header h3"
            );


        if (title) {

            title.textContent =
                idea.name || "Untitled Idea";

        }


        /* Idea description */

        const description =
            ideaPanel.querySelector(
                ".idea-description strong"
            );


        if (description) {

            description.textContent =
                idea.description ||
                "No description added yet.";

        }


        /* Detailed description */

        const paragraph =
            ideaPanel.querySelector(
                ".idea-description p"
            );


        if (paragraph) {

            paragraph.textContent =
                idea.description ||
                "Add a description to help VentureIQ understand your idea.";

        }


        /* Viability */

        const metrics =
            ideaPanel.querySelectorAll(
                ".idea-metric"
            );


        if (metrics[0]) {

            updateMetric(
                metrics[0],
                idea.viability_score,
                "%"
            );

        }


        /* Market fit */

        if (metrics[1]) {

            updateMetric(
                metrics[1],
                idea.market_fit_score,
                "%"
            );

        }


        /* Competition */

        if (metrics[2]) {

            const competition =
                idea.competition_level ||
                "Not analyzed";


            const strong =
                metrics[2].querySelector(
                    "strong"
                );


            const bar =
                metrics[2].querySelector(
                    ".metric-bar span"
                );


            if (strong) {

                strong.textContent =
                    competition;

            }


            if (bar) {

                const width =
                    competition === "Low"
                        ? 30
                        : competition === "High"
                            ? 85
                            : 55;


                bar.style.width =
                    `${width}%`;

            }

        }


        /* Last updated */

        const footerText =
            ideaPanel.querySelector(
                ".idea-footer span"
            );


        if (footerText) {

            footerText.textContent =
                `Updated ${formatRelativeTime(idea.updated_at || idea.created_at)}`;

        }

    }


    /* =====================================================
       UPDATE METRIC
    ===================================================== */

    function updateMetric(
        metric,
        value,
        suffix = ""
    ) {

        const number =
            Number(value) || 0;


        const strong =
            metric.querySelector(
                "strong"
            );


        const bar =
            metric.querySelector(
                ".metric-bar span"
            );


        if (strong) {

            strong.textContent =
                `${Math.round(number)}${suffix}`;

        }


        if (bar) {

            bar.style.width =
                `${Math.max(0, Math.min(100, number))}%`;

        }

    }


    /* =====================================================
       EMPTY IDEA STATE
    ===================================================== */

    function showNoIdeaState() {

        const ideaPanel =
            document.querySelector(
                ".idea-panel"
            );


        if (!ideaPanel) {
            return;
        }


        const title =
            ideaPanel.querySelector(
                ".panel-header h3"
            );


        if (title) {

            title.textContent =
                "No ideas yet";

        }


        const strong =
            ideaPanel.querySelector(
                ".idea-description strong"
            );


        if (strong) {

            strong.textContent =
                "Create your first startup idea";

        }


        const paragraph =
            ideaPanel.querySelector(
                ".idea-description p"
            );


        if (paragraph) {

            paragraph.textContent =
                "Start exploring your startup idea with VentureIQ.";

        }


        const metrics =
            ideaPanel.querySelectorAll(
                ".idea-metric"
            );


        metrics.forEach(
            metric => {

                const value =
                    metric.querySelector(
                        "strong"
                    );


                const bar =
                    metric.querySelector(
                        ".metric-bar span"
                    );


                if (value) {
                    value.textContent = "—";
                }


                if (bar) {
                    bar.style.width = "0%";
                }

            }
        );

    }


    /* =====================================================
       LOAD ANALYSES
    ===================================================== */

    async function loadAnalyses() {

        const {
            data: analyses,
            error
        } = await supabase
            .from("analyses")
            .select("*")
            .eq("user_id", currentUser.id)
            .order("created_at", {
                ascending: false
            });


        if (error) {

            console.error(
                "Analysis loading error:",
                error
            );

            updateMarketOpportunityChart([]);
            updateCompetitiveLandscape([]);
            updateSavedInsights([]);
            showAnalysisSectionError();
            return;
        }


        const analysisList =
            analyses || [];

        updateMarketOpportunityChart(analysisList);
        updateCompetitiveLandscape(analysisList);
        updateSavedInsights(analysisList);

        updateMarketSignals(
            analysisList
        );


        updateStartupHealth(
            analysisList
        );

    }


    function updateMarketOpportunityChart(analyses) {
        const chart = document.querySelector(".market-chart");
        const line = chart?.querySelector(".market-line");
        const area = chart?.querySelector(".market-area");
        const labels = document.getElementById("marketChartLabels");
        const empty = document.getElementById("marketChartEmpty");
        const source = document.getElementById("marketChartSource");
        const tip = document.getElementById("marketTip");

        if (!chart || !line || !area || !labels || !empty) {
            return;
        }

        const points = analyses
            .filter(analysis =>
                analysis.market_opportunity !== null &&
                analysis.market_opportunity !== undefined &&
                analysis.market_opportunity !== ""
            )
            .map(analysis => ({
                score: Number(analysis.market_opportunity),
                createdAt: analysis.created_at
            }))
            .filter(point =>
                Number.isFinite(point.score) &&
                point.score >= 0 &&
                point.score <= 100
            )
            .slice(0, 5)
            .reverse();

        chart.querySelectorAll(".market-point").forEach(point => point.remove());
        line.setAttribute("points", "");
        area.setAttribute("d", "");
        labels.replaceChildren();
        if (tip) {
            tip.classList.remove("is-visible");
        }

        if (!points.length) {
            empty.textContent =
                "No saved market opportunity scores yet. Complete and save a market analysis first.";
            empty.hidden = false;
            chart.setAttribute(
                "aria-label",
                "No market opportunity scores are available from saved analyses"
            );
            if (source) {
                source.textContent = "No saved market data";
            }
            return;
        }

        empty.hidden = true;
        const coordinates = points.map((point, index) => {
            const x = points.length === 1
                ? 260
                : 20 + (480 * index) / (points.length - 1);
            const y = 200 - (point.score * 1.8);

            const circle = document.createElementNS(
                "http://www.w3.org/2000/svg",
                "circle"
            );
            circle.setAttribute("class", "market-point");
            circle.setAttribute("cx", x.toFixed(1));
            circle.setAttribute("cy", y.toFixed(1));
            circle.setAttribute("r", "4.5");
            circle.setAttribute("tabindex", "0");
            circle.setAttribute("data-value", `Market opportunity: ${point.score}/100`);
            circle.setAttribute(
                "data-label",
                formatMarketAnalysisDate(point.createdAt)
            );
            line.parentNode.insertBefore(circle, line.nextSibling);

            const label = document.createElement("span");
            label.textContent = formatMarketAnalysisDate(point.createdAt);
            labels.append(label);

            return { x, y };
        });

        const linePoints = coordinates
            .map(point => `${point.x.toFixed(1)},${point.y.toFixed(1)}`)
            .join(" ");
        line.setAttribute("points", linePoints);

        if (coordinates.length > 1) {
            const first = coordinates[0];
            const last = coordinates[coordinates.length - 1];
            area.setAttribute(
                "d",
                `M${linePoints.replace(/ /g, " L")} L${last.x.toFixed(1)},200 L${first.x.toFixed(1)},200 Z`
            );
        }

        chart.setAttribute(
            "aria-label",
            `Market opportunity scores from ${points.length} saved market ${points.length === 1 ? "analysis" : "analyses"}`
        );
        if (source) {
            source.textContent =
                `${points.length} saved market ${points.length === 1 ? "score" : "scores"}`;
        }

        window.dispatchEvent(new Event("ventureiq:market-chart-updated"));
    }


    function formatMarketAnalysisDate(timestamp) {
        if (!timestamp) {
            return "Saved analysis";
        }

        const date = new Date(timestamp);
        return Number.isNaN(date.getTime())
            ? "Saved analysis"
            : date.toLocaleDateString();
    }


    function updateCompetitiveLandscape(analyses) {
        const points = document.getElementById("competitivePoints");
        const empty = document.getElementById("competitiveEmpty");
        const legend = document.getElementById("competitiveLegend");
        const source = document.getElementById("competitiveSource");

        if (!points || !empty || !legend) {
            return;
        }

        const competitors = [];
        const seenNames = new Set();

        function addCompetitors(value, allowNameString = false) {
            if (Array.isArray(value)) {
                value.forEach(item => addCompetitors(item, true));
                return;
            }

            if (typeof value === "string") {
                if (/^[\s]*[\[{]/.test(value)) {
                    try {
                        addCompetitors(JSON.parse(value));
                    } catch (error) {
                        console.warn("Saved competitor data could not be parsed:", error);
                    }
                    return;
                }

                if (allowNameString) {
                    addCompetitors({ name: value });
                }
                return;
            }

            if (!value || typeof value !== "object") {
                return;
            }

            if (typeof value.name === "string" && value.name.trim()) {
                const name = value.name.trim();
                if (
                    /^competitor\s+[a-z]$/i.test(name) ||
                    seenNames.has(name.toLowerCase())
                ) {
                    return;
                }

                seenNames.add(name.toLowerCase());
                competitors.push({
                    name,
                    innovation: readCompetitorScore(
                        value,
                        ["innovationScore", "innovation_score"]
                    ),
                    reach: readCompetitorScore(
                        value,
                        ["presenceScore", "presence_score"]
                    )
                });
                return;
            }

            Object.entries(value).forEach(([nestedKey, nestedValue]) => {
                if (/competitor/i.test(nestedKey)) {
                    addCompetitors(nestedValue);
                }
            });
        }

        analyses.forEach(analysis => {
            Object.entries(analysis).forEach(([key, value]) => {
                if (!/competitor/i.test(key)) {
                    return;
                }

                addCompetitors(value, Array.isArray(value));
            });
        });

        points.replaceChildren();
        legend.replaceChildren();

        if (!competitors.length) {
            empty.textContent =
                "No saved competitor analysis is available yet. Complete and save a competitor analysis first.";
            empty.hidden = false;
            if (source) {
                source.textContent = "No saved competitor data";
            }
            return;
        }

        const canPlot = competitors.some(competitor =>
            competitor.innovation !== null && competitor.reach !== null
        );

        competitors.forEach(competitor => {
            const legendItem = document.createElement("span");
            legendItem.textContent = competitor.name;
            legend.append(legendItem);

            if (
                competitor.innovation === null ||
                competitor.reach === null
            ) {
                return;
            }

            const dot = document.createElement("div");
            dot.className = "lm-dot";
            dot.style.left = `${competitor.innovation}%`;
            dot.style.top = `${100 - competitor.reach}%`;
            dot.setAttribute("aria-label", competitor.name);

            const popup = document.createElement("span");
            popup.className = "lm-pop";
            popup.textContent = competitor.name;
            dot.append(popup);
            points.append(dot);
        });

        empty.textContent = canPlot
            ? ""
            : "Competitor names are saved, but positioning scores are not available.";
        empty.hidden = canPlot;
        if (source) {
            source.textContent =
                `${competitors.length} saved competitor${competitors.length === 1 ? "" : "s"}`;
        }
    }


    function readCompetitorScore(competitor, keys) {
        const key = keys.find(name => competitor?.[name] !== null &&
            competitor?.[name] !== undefined &&
            competitor?.[name] !== "");
        if (!key) {
            return null;
        }

        const score = Number(competitor[key]);
        return Number.isFinite(score) && score >= 0 && score <= 100
            ? score
            : null;
    }


    function updateSavedInsights(analyses) {
        const grid = document.getElementById("aiInsightGrid");
        const empty = document.getElementById("aiInsightsEmpty");
        const source = document.getElementById("aiInsightsSource");

        if (!grid || !empty) {
            return;
        }

        const insights = [];
        const seen = new Set();
        const insightKeyPattern =
            /(insight|recommend|risk|opportunit|summary|challenge|outlook|market.?condition)/i;

        function addInsight(title, description, sourceKey) {
            const text = typeof description === "string"
                ? description.trim()
                : "";
            if (!text) {
                return;
            }

            const identity = `${title}\n${text}`.toLowerCase();
            if (seen.has(identity)) {
                return;
            }
            seen.add(identity);
            insights.push({
                title: typeof title === "string" && title.trim()
                    ? title.trim()
                    : sourceKey.replace(/[_-]+/g, " "),
                description: text,
                source: sourceKey.replace(/[_-]+/g, " ")
            });
        }

        function collectInsights(value, sourceKey) {
            if (typeof value === "string") {
                addInsight("", value, sourceKey);
                return;
            }

            if (Array.isArray(value)) {
                value.forEach(item => collectInsights(item, sourceKey));
                return;
            }

            if (!value || typeof value !== "object") {
                return;
            }

            const title =
                typeof value.title === "string"
                    ? value.title
                    : typeof value.name === "string"
                        ? value.name
                        : "";
            const description = [
                value.description,
                value.desc,
                value.detail,
                value.text,
                value.summary,
                value.content,
                value.recommendation,
                value.insight
            ].find(item => typeof item === "string" && item.trim());

            if (description) {
                addInsight(title, description, sourceKey);
                return;
            }

            Object.entries(value).forEach(([nestedKey, nestedValue]) => {
                if (insightKeyPattern.test(nestedKey)) {
                    collectInsights(nestedValue, nestedKey);
                }
            });
        }

        analyses.forEach(analysis => {
            Object.entries(analysis).forEach(([key, value]) => {
                if (insightKeyPattern.test(key)) {
                    collectInsights(value, key);
                }
            });
        });

        grid.replaceChildren();

        if (!insights.length) {
            empty.textContent =
                "No saved AI insights are available. Complete and save an analysis that includes insights or recommendations.";
            grid.append(empty);
            if (source) {
                source.textContent = "No saved insights";
            }
            return;
        }

        insights.slice(0, 6).forEach(insight => {
            const card = document.createElement("article");
            card.className = "ai-insight-card";
            card.innerHTML =
                `<div class="aii-top"><span class="aii-icon"><i class="fa-solid fa-lightbulb"></i></span><span class="priority">${escapeHTML(insight.source)}</span></div>` +
                `<h4>${escapeHTML(insight.title)}</h4>` +
                `<p>${escapeHTML(insight.description)}</p>`;
            grid.append(card);
        });

        if (source) {
            source.textContent =
                `${insights.length} saved insight${insights.length === 1 ? "" : "s"}`;
        }
    }


    function showAnalysisSectionError() {
        const chartEmpty = document.getElementById("marketChartEmpty");
        const competitiveEmpty = document.getElementById("competitiveEmpty");
        const insightGrid = document.getElementById("aiInsightGrid");

        if (chartEmpty) {
            chartEmpty.textContent = "Unable to load saved market analyses.";
            chartEmpty.hidden = false;
        }
        if (competitiveEmpty) {
            competitiveEmpty.textContent = "Unable to load saved competitor analyses.";
            competitiveEmpty.hidden = false;
        }
        if (insightGrid) {
            insightGrid.textContent = "Unable to load saved AI insights.";
        }
        ["marketChartSource", "competitiveSource", "aiInsightsSource"]
            .forEach(id => {
                const source = document.getElementById(id);
                if (source) {
                    source.textContent = "Data unavailable";
                }
            });
        const marketRecordCount =
            document.getElementById("marketRecordCount");
        if (marketRecordCount) {
            marketRecordCount.textContent = "Unavailable";
        }
        const marketCard =
            document.querySelectorAll(".overview-card")[2];
        const marketDescription =
            marketCard?.querySelector("small");
        if (marketDescription) {
            marketDescription.textContent =
                "Unable to load saved market analyses.";
        }
    }


    /* =====================================================
       MARKET SIGNALS
    ===================================================== */

    function updateMarketSignals(
        analyses
    ) {

        const cards =
            document.querySelectorAll(
                ".overview-card"
            );


        const marketCard =
            cards[2];


        if (!marketCard) {
            return;
        }


        const signalCount =
            analyses.filter(
                analysis =>
                    Number(
                        analysis.market_signals
                    ) > 0
            ).length;


        const value =
            marketCard.querySelector(
                ".overview-value"
            );


        const small =
            marketCard.querySelector(
                "small"
            );

        const recordCount =
            document.getElementById("marketRecordCount");

        if (recordCount) {
            recordCount.textContent = analyses.length
                ? `${analyses.length} saved`
                : "No data";
        }

        if (value) {

            value.textContent =
                signalCount;

        }


        if (small) {

            small.textContent =
                signalCount
                    ? `${signalCount} market signal${signalCount === 1 ? "" : "s"} detected`
                    : "No market signals detected yet";

        }


        /* Signal bars */

        const bars =
            marketCard.querySelectorAll(
                ".signal-bars span"
            );


        bars.forEach(
            (bar, index) => {

                if (index < signalCount) {

                    bar.classList.add(
                        "active"
                    );

                } else {

                    bar.classList.remove(
                        "active"
                    );

                }

            }
        );

    }


    /* =====================================================
       STARTUP HEALTH
    ===================================================== */

    function updateStartupHealth(
        analyses
    ) {

        const panel =
            document.querySelector(
                ".intelligence-panel"
            );


        if (!panel) {
            return;
        }


        const latest =
            analyses[0];


        if (!latest) {
            return;
        }


        const market =
            Number(
                latest.market_opportunity
            ) || 0;


        const product =
            Number(
                latest.product_clarity
            ) || 0;


        const competition =
            Number(
                latest.competitive_position
            ) || 0;


        const healthValues =
            [
                market,
                product,
                competition
            ].filter(
                value =>
                    value > 0
            );


        const healthScore =
            healthValues.length
                ? Math.round(
                    healthValues.reduce(
                        (sum, value) =>
                            sum + value,
                        0
                    ) /
                    healthValues.length
                )
                : 0;


        /* Score */

        const score =
            panel.querySelector(
                ".score-center strong"
            );


        if (score) {

            score.textContent =
                healthScore;

        }


        /* Score circle */

        const progress =
            panel.querySelector(
                ".score-progress"
            );


        if (progress) {

            const radius = 50;

            const circumference =
                2 * Math.PI * radius;

            const offset =
                circumference -
                (healthScore / 100) *
                circumference;


            progress.style.strokeDasharray =
                circumference;


            progress.style.strokeDashoffset =
                offset;

        }


        /* Health message */

        const healthStrong =
            panel.querySelector(
                ".health-score > div:last-child strong"
            );


        const healthParagraph =
            panel.querySelector(
                ".health-score > div:last-child p"
            );


        if (healthStrong) {

            if (healthScore >= 80) {

                healthStrong.textContent =
                    "Healthy momentum";

            } else if (healthScore >= 60) {

                healthStrong.textContent =
                    "Promising momentum";

            } else {

                healthStrong.textContent =
                    "Needs attention";

            }

        }


        if (healthParagraph) {

            healthParagraph.textContent =
                `Based on your latest VentureIQ analysis.`;

        }


        /* Factor bars */

        const factors =
            panel.querySelectorAll(
                ".health-factor"
            );


        if (factors[0]) {

            updateHealthFactor(
                factors[0],
                market
            );

        }


        if (factors[1]) {

            updateHealthFactor(
                factors[1],
                product
            );

        }


        if (factors[2]) {

            updateHealthFactor(
                factors[2],
                competition
            );

        }

    }


    /* =====================================================
       HEALTH FACTOR
    ===================================================== */

    function updateHealthFactor(
        element,
        value
    ) {

        const number =
            Math.round(
                Number(value) || 0
            );


        const strong =
            element.querySelector(
                ".factor-top strong"
            );


        const bar =
            element.querySelector(
                ".factor-bar span"
            );


        if (strong) {

            strong.textContent =
                number;

        }


        if (bar) {

            bar.style.width =
                `${Math.max(0, Math.min(100, number))}%`;

        }

    }


    /* =====================================================
       LOAD ROADMAP
    ===================================================== */

    async function loadRoadmap() {

        const {
            data: roadmaps,
            error
        } = await supabase
            .from("roadmaps")
            .select("*")
            .eq("user_id", currentUser.id)
            .order("updated_at", {
                ascending: false
            });


        if (error) {

            console.error(
                "Roadmap loading error:",
                error
            );

            updateRoadmap(
                null,
                null,
                "Unable to load saved roadmap data."
            );
            return;
        }


        const roadmap =
            roadmaps?.[0];


        if (!roadmap) {

            updateRoadmap(
                null,
                null
            );

            return;
        }


        updateRoadmap(
            roadmap.progress,
            roadmap
        );

    }


    /* =====================================================
       UPDATE ROADMAP
    ===================================================== */

    function updateRoadmap(
        progress,
        roadmap,
        errorMessage = null
    ) {

        const cards =
            document.querySelectorAll(
                ".overview-card"
            );


        const roadmapCard =
            cards[3];


        if (!roadmapCard) {
            return;
        }


        const hasProgress =
            progress !== null &&
            progress !== undefined &&
            progress !== "" &&
            Number.isFinite(Number(progress)) &&
            Number(progress) >= 0 &&
            Number(progress) <= 100;

        const percentage = hasProgress
            ? Math.round(Number(progress))
            : null;


        const value =
            roadmapCard.querySelector(
                ".overview-value"
            );


        const bar =
            roadmapCard.querySelector(
                ".mini-progress span"
            );


        const small =
            roadmapCard.querySelector(
                "small"
            );

        const roadmapStatus =
            document.getElementById("roadmapRecordStatus");

        if (roadmapStatus) {
            roadmapStatus.textContent = errorMessage
                ? "Unavailable"
                : roadmap
                    ? "Saved"
                    : "No roadmap";
        }


        if (value) {

            value.innerHTML = percentage === null
                ? "—"
                : `${percentage}<span>%</span>`;

        }


        if (bar) {

            bar.style.width =
                `${percentage ?? 0}%`;

        }


        if (small) {

            if (errorMessage) {
                small.textContent = errorMessage;
            } else if (!roadmap) {
                small.textContent = "No saved roadmap yet";
            } else if (
                typeof roadmap.next_milestone === "string" &&
                roadmap.next_milestone.trim()
            ) {

                small.textContent =
                    `Next: ${roadmap.next_milestone.trim()}`;

            } else {

                small.textContent =
                    percentage === null
                        ? "Saved roadmap has no progress value"
                        : "Progress from saved roadmap";

            }

        }

        const track =
            document.getElementById("executionRoadmapTrack");

        if (!track) {
            return;
        }

        track.replaceChildren();

        if (errorMessage) {
            setRoadmapStatus(track, errorMessage);
            return;
        }

        if (!roadmap) {
            setRoadmapStatus(
                track,
                "No saved roadmap yet. Create and save a roadmap to see progress here."
            );
            return;
        }

        const milestone = typeof roadmap.next_milestone === "string"
            ? roadmap.next_milestone.trim()
            : "";

        if (!milestone && percentage === null) {
            setRoadmapStatus(
                track,
                "A saved roadmap exists, but it has no saved progress or next milestone."
            );
            return;
        }

        const step = document.createElement("div");
        step.className = "exec-step current";

        const dot = document.createElement("span");
        dot.className = "exec-dot";
        dot.textContent = milestone ? ">" : `${percentage}%`;

        const title = document.createElement("strong");
        title.textContent = milestone ? "Next milestone" : "Saved roadmap progress";

        const detail = document.createElement("small");
        detail.textContent = milestone
            ? milestone
            : `${percentage}% recorded`;

        step.append(dot, title, detail);
        track.append(step);

    }


    function setRoadmapStatus(track, message) {
        const status = document.createElement("p");
        status.className = "demo-note";
        status.setAttribute("role", "status");
        status.textContent = message;
        track.append(status);
    }


    /* =====================================================
       LOAD ACTIVITIES
    ===================================================== */

    async function loadActivities() {

        const {
            data: activities,
            error
        } = await supabase
            .from("activities")
            .select("*")
            .eq("user_id", currentUser.id)
            .order("created_at", {
                ascending: false
            })
            .limit(4);


        if (error) {

            console.error(
                "Activities loading error:",
                error
            );

            return;
        }


        legacyActivities = activities || [];
        renderRecentActivities();

    }


    function loadFeatureActivities() {

        const summary =
            document.getElementById("featureActivitySummary");

        try {
            featureActivities =
                readFeatureActivities(currentUser.id);

            if (summary) {
                const latestActivity = featureActivities[0];
                summary.textContent = featureActivities.length
                    ? `${featureActivities.length} recent feature ${featureActivities.length === 1 ? "summary" : "summaries"}${latestActivity ? ` · Latest: ${latestActivity.summary}` : ""}`
                    : "Complete a feature to see its summary here.";
            }
        } catch (error) {
            console.error("Feature activity loading error:", error);
            if (summary) {
                summary.textContent = "Unable to load feature summaries from this browser.";
            }
        }

        renderRecentActivities();
    }


    function handleFeatureActivityChange(event) {
        if (
            event.type === "storage" &&
            event.key !== getFeatureActivityStorageKey(currentUser.id)
        ) {
            return;
        }

        if (event.detail?.userId && event.detail.userId !== currentUser.id) {
            return;
        }

        loadFeatureActivities();
    }


    function renderRecentActivities() {
        const featureItems = featureActivities.map(activity => ({
            activity_type: activity.feature_key,
            title: activity.title,
            description: activity.summary,
            created_at: activity.created_at
        }));

        const activities = [
            ...legacyActivities,
            ...featureItems
        ]
            .sort((first, second) =>
                new Date(second.created_at) - new Date(first.created_at)
            )
            .slice(0, 4);

        updateActivities(activities);
    }


    /* =====================================================
       UPDATE ACTIVITIES
    ===================================================== */

    function updateActivities(
        activities
    ) {

        const activityList =
            document.querySelector(
                ".activity-list"
            );


        if (!activityList) {
            return;
        }


        if (!activities.length) {

            activityList.innerHTML = `
                <div class="activity-item">
                    <div class="activity-icon">
                        <i class="fa-regular fa-clock"></i>
                    </div>

                    <div class="activity-info">
                        <strong>No activity yet</strong>
                        <span>Your VentureIQ activity will appear here.</span>
                    </div>

                    <time>—</time>
                </div>
            `;

            return;
        }


        activityList.innerHTML =
            activities
                .map(
                    activity => {

                        const icon =
                            getActivityIcon(
                                activity.activity_type
                            );


                        return `
                            <div class="activity-item">

                                <div class="activity-icon">
                                    <i class="${icon}"></i>
                                </div>

                                <div class="activity-info">

                                    <strong>
                                        ${escapeHTML(
                                            activity.title || "Activity"
                                        )}
                                    </strong>

                                    <span>
                                        ${escapeHTML(
                                            activity.description || ""
                                        )}
                                    </span>

                                </div>

                                <time>
                                    ${formatRelativeTime(
                                        activity.created_at
                                    )}
                                </time>

                            </div>
                        `;

                    }
                )
                .join("");

    }


    /* =====================================================
       ACTIVITY ICON
    ===================================================== */

    function getActivityIcon(
        type
    ) {

        const icons = {

            analysis:
                "fa-solid fa-gauge-high",

            market:
                "fa-solid fa-chart-line",

            roadmap:
                "fa-solid fa-route",

            idea:
                "fa-regular fa-lightbulb",

            competitor:
                "fa-solid fa-users-viewfinder",

            "idea-discovery":
                "fa-regular fa-lightbulb",

            "idea-validation":
                "fa-solid fa-wand-magic-sparkles",

            viability:
                "fa-solid fa-gauge-high",

            "market-intelligence":
                "fa-solid fa-chart-line",

            "competitor-analysis":
                "fa-solid fa-users-viewfinder",

            "strategic-intelligence":
                "fa-solid fa-chess",

            "execution-roadmap":
                "fa-solid fa-route",

            default:
                "fa-regular fa-bell"

        };


        return icons[type] ||
            icons.default;

    }


    /* =====================================================
       FORMAT RELATIVE TIME
    ===================================================== */

    function formatRelativeTime(
        timestamp
    ) {

        if (!timestamp) {
            return "—";
        }


        const date =
            new Date(timestamp);


        const now =
            new Date();


        const difference =
            Math.floor(
                (now - date) / 1000
            );


        if (difference < 60) {
            return "now";
        }


        const minutes =
            Math.floor(
                difference / 60
            );


        if (minutes < 60) {
            return `${minutes}m`;
        }


        const hours =
            Math.floor(
                minutes / 60
            );


        if (hours < 24) {
            return `${hours}h`;
        }


        const days =
            Math.floor(
                hours / 24
            );


        if (days < 30) {
            return `${days}d`;
        }


        const months =
            Math.floor(
                days / 30
            );


        return `${months}mo`;

    }


    /* =====================================================
       ESCAPE HTML
    ===================================================== */

    function escapeHTML(
        value
    ) {

        const div =
            document.createElement(
                "div"
            );


        div.textContent =
            value;


        return div.innerHTML;

    }


    /* =====================================================
       REALTIME SUPABASE UPDATES
    ===================================================== */

    function setupRealtimeUpdates() {

        if (!currentUser) {
            return;
        }


        const channel =
            supabase
                .channel(
                    `ventureiq-dashboard-${currentUser.id}`
                )


                /* -----------------------------------------
                   IDEAS
                ----------------------------------------- */

                .on(
                    "postgres_changes",
                    {
                        event: "*",
                        schema: "public",
                        table: "ideas",
                        filter:
                            `user_id=eq.${currentUser.id}`
                    },
                    async () => {

                        console.log(
                            "Ideas changed — refreshing dashboard."
                        );

                        await loadIdeas();

                    }
                )


                /* -----------------------------------------
                   ANALYSES
                ----------------------------------------- */

                .on(
                    "postgres_changes",
                    {
                        event: "*",
                        schema: "public",
                        table: "analyses",
                        filter:
                            `user_id=eq.${currentUser.id}`
                    },
                    async () => {

                        console.log(
                            "Analysis changed — refreshing dashboard."
                        );

                        await loadAnalyses();

                    }
                )


                /* -----------------------------------------
                   ROADMAP
                ----------------------------------------- */

                .on(
                    "postgres_changes",
                    {
                        event: "*",
                        schema: "public",
                        table: "roadmaps",
                        filter:
                            `user_id=eq.${currentUser.id}`
                    },
                    async () => {

                        console.log(
                            "Roadmap changed — refreshing dashboard."
                        );

                        await loadRoadmap();

                    }
                )


                /* -----------------------------------------
                   ACTIVITIES
                ----------------------------------------- */

                .on(
                    "postgres_changes",
                    {
                        event: "*",
                        schema: "public",
                        table: "activities",
                        filter:
                            `user_id=eq.${currentUser.id}`
                    },
                    async () => {

                        console.log(
                            "Activity changed — refreshing dashboard."
                        );

                        await loadActivities();

                    }
                )

                /* -----------------------------------------
                   PROFILE
                ----------------------------------------- */

                .on(
                    "postgres_changes",
                    {
                        event: "*",
                        schema: "public",
                        table: "profiles",
                        filter:
                            `id=eq.${currentUser.id}`
                    },
                    async () => {

                        console.log(
                            "Profile changed — refreshing user information."
                        );

                        await loadUserProfile();

                    }
                )


                .subscribe(
                    status => {

                        console.log(
                            "VentureIQ realtime status:",
                            status
                        );

                    }
                );


        /* Store channel for cleanup */

        window.ventureIQDashboardChannel =
            channel;

    }


    /* =====================================================
       MOBILE SIDEBAR
    ===================================================== */

    function openSidebar() {

        if (!sidebar) {
            return;
        }


        sidebar.classList.add(
            "open"
        );


        if (sidebarOverlay) {

            sidebarOverlay.classList.add(
                "active"
            );

        }

    }


    function closeSidebar() {

        if (!sidebar) {
            return;
        }


        sidebar.classList.remove(
            "open"
        );


        if (sidebarOverlay) {

            sidebarOverlay.classList.remove(
                "active"
            );

        }

    }


    if (mobileMenu) {

        mobileMenu.addEventListener(
            "click",
            () => {

                if (
                    sidebar &&
                    sidebar.classList.contains("open")
                ) {

                    closeSidebar();

                } else {

                    openSidebar();

                }

            }
        );

    }


    if (sidebarOverlay) {

        sidebarOverlay.addEventListener(
            "click",
            closeSidebar
        );

    }


    /* =====================================================
       SIDEBAR NAVIGATION
    ===================================================== */

    const pageNames = {

        dashboard:
            "Dashboard",

        ideas:
            "My Ideas",

        validator:
            "Idea Validator",

        market:
            "Market Intelligence",

        competitors:
            "Competitor Analysis",

        score:
            "Viability Score",

        roadmap:
            "Execution Roadmap",

        notifications:
            "Notifications",

        settings:
            "Settings"

    };


    navItems.forEach(
        item => {

            item.addEventListener(
                "click",
                event => {

                    const href = item.getAttribute("href");

                    if (href && href !== "#") {
                        return;
                    }

                    event.preventDefault();


                    const page =
                        item.getAttribute(
                            "data-page"
                        );


                    navItems.forEach(
                        nav => {

                            nav.classList.remove(
                                "active"
                            );

                        }
                    );


                    item.classList.add(
                        "active"
                    );


                    if (
                        pageTitle &&
                        pageNames[page]
                    ) {

                        pageTitle.textContent =
                            pageNames[page];

                    }

                    if (page === "ideas") {
                        document.querySelector(".idea-panel")?.scrollIntoView({
                            behavior: "smooth",
                            block: "start"
                        });
                    }


                    closeSidebar();


                    console.log(
                        `VentureIQ page selected: ${page}`
                    );

                }
            );

        }
    );


    /* =====================================================
       QUICK ACTIONS
    ===================================================== */

    quickActions.forEach(
        action => {

            action.addEventListener(
                "click",
                () => {

                    const target =
                        action.getAttribute(
                            "data-action"
                        );


                    const matchingNav =
                        document.querySelector(
                            `.nav-item[data-page="${target}"]`
                        );


                    if (matchingNav) {

                        matchingNav.click();

                    }

                }
            );

        }
    );


    /* =====================================================
       NEW IDEA BUTTON
    ===================================================== */

    if (newIdeaButton) {

        newIdeaButton.addEventListener(
            "click",
            () => {

                window.location.href = "aivalidation.html";

            }
        );

    }


    /* =====================================================
       THEME TOGGLE
    ===================================================== */

    if (themeToggle) {

        themeToggle.addEventListener(
            "click",
            () => {

                document.body.classList.toggle(
                    "light-theme"
                );


                const icon =
                    themeToggle.querySelector(
                        "i"
                    );


                if (
                    document.body.classList.contains(
                        "light-theme"
                    )
                ) {

                    if (icon) {

                        icon.classList.remove(
                            "fa-sun"
                        );

                        icon.classList.add(
                            "fa-moon"
                        );

                    }


                    localStorage.setItem(
                        "ventureiq-theme",
                        "light"
                    );

                } else {

                    if (icon) {

                        icon.classList.remove(
                            "fa-moon"
                        );

                        icon.classList.add(
                            "fa-sun"
                        );

                    }


                    localStorage.setItem(
                        "ventureiq-theme",
                        "dark"
                    );

                }

            }
        );

    }


    /* =====================================================
       LOAD SAVED THEME
       Light is the default experience for the dashboard;
       dark is applied only when explicitly saved. The
       toggle mechanism and stored key/values are unchanged.
    ===================================================== */

    const savedTheme =
        localStorage.getItem(
            "ventureiq-theme"
        );


    if (
        savedTheme !== "dark"
    ) {

        document.body.classList.add(
            "light-theme"
        );


        const icon =
            themeToggle?.querySelector(
                "i"
            );


        if (icon) {

            icon.classList.remove(
                "fa-sun"
            );

            icon.classList.add(
                "fa-moon"
            );

        }

    }


    /* =====================================================
       SEARCH BUTTON
    ===================================================== */

    if (searchButton) {

        searchButton.addEventListener(
            "click",
            () => {

                const searchTerm =
                    prompt(
                        "What would you like to search in VentureIQ?"
                    );


                if (
                    searchTerm &&
                    searchTerm.trim() !== ""
                ) {

                    console.log(
                        "Searching for:",
                        searchTerm
                    );


                    alert(
                        `Search feature will search for: ${searchTerm}`
                    );

                }

            }
        );

    }


    /* =====================================================
       NOTIFICATION BUTTON
    ===================================================== */

    if (notificationButton) {

        notificationButton.addEventListener(
            "click",
            () => {

                alert(
                    "You have new VentureIQ notifications."
                );

            }
        );

    }


    /* =====================================================
       KEYBOARD SHORTCUT
       ESC = CLOSE SIDEBAR
    ===================================================== */

    document.addEventListener(
        "keydown",
        event => {

            if (
                event.key === "Escape"
            ) {

                closeSidebar();

            }

        }
    );


    /* =====================================================
       WINDOW RESIZE
    ===================================================== */

    window.addEventListener(
        "resize",
        () => {

            if (
                window.innerWidth > 900
            ) {

                closeSidebar();

            }

        }
    );


    /* =====================================================
       DASHBOARD READY
    ===================================================== */

    console.log(
        "VentureIQ Dashboard initialized successfully."
    );

});


/* =========================================================
   =========================================================
   VENTUREIQ — PREMIUM DASHBOARD UI ENHANCEMENTS
   Progressive enhancement only. Everything is feature-
   detected and wrapped in try/catch so a failure here can
   never break the Supabase-connected dashboard logic above.
   No API calls, no auth, no navigation changes.
   =========================================================
========================================================= */

(function premiumDashboardUI() {
    "use strict";

    var prefersReduced = false;
    try {
        prefersReduced = window.matchMedia(
            "(prefers-reduced-motion: reduce)"
        ).matches;
    } catch (e) { /* noop */ }

    function ready(fn) {
        if (document.readyState === "loading") {
            document.addEventListener("DOMContentLoaded", fn, { once: true });
        } else {
            fn();
        }
    }

    /* ---- Animated number count-up ---------------------- */

    function countUp(el, duration) {
        try {
            var textNode = null;
            for (var i = 0; i < el.childNodes.length; i++) {
                if (el.childNodes[i].nodeType === 3 &&
                    /\d/.test(el.childNodes[i].nodeValue)) {
                    textNode = el.childNodes[i];
                    break;
                }
            }
            var raw = (textNode ? textNode.nodeValue : el.textContent) || "";
            var match = raw.replace(/,/g, "").match(/-?\d+(\.\d+)?/);
            if (!match) return;

            var target = parseFloat(match[0]);
            if (!isFinite(target)) return;

            var isFloat = match[0].indexOf(".") !== -1;
            var start = performance.now();
            var dur = duration || 900;

            function frame(now) {
                var p = Math.min((now - start) / dur, 1);
                var eased = 1 - Math.pow(1 - p, 3);
                var val = target * eased;
                var out = isFloat ? val.toFixed(1) : String(Math.round(val));
                if (textNode) {
                    textNode.nodeValue = out;
                } else {
                    el.textContent = out;
                }
                if (p < 1) requestAnimationFrame(frame);
            }
            requestAnimationFrame(frame);
        } catch (e) { /* noop */ }
    }

    /* ---- Score ring ----------------------------------- */

    function animateScoreRing() {
        try {
            var ring = document.querySelector(
                ".intelligence-panel .score-progress"
            );
            var label = document.querySelector(
                ".intelligence-panel .score-center strong"
            );
            if (!ring) return;

            var circumference = 314;
            var score = 78;
            if (label) {
                var m = (label.getAttribute("data-count-to") ||
                    label.textContent || "").match(/\d+/);
                if (m) score = parseInt(m[0], 10);
            }
            score = Math.max(0, Math.min(100, score));
            var offset = circumference - (score / 100) * circumference;

            if (prefersReduced) {
                ring.style.strokeDashoffset = String(offset);
                return;
            }
            ring.style.strokeDashoffset = String(circumference);
            requestAnimationFrame(function () {
                requestAnimationFrame(function () {
                    ring.style.strokeDashoffset = String(offset);
                });
            });
        } catch (e) { /* noop */ }
    }

    /* ---- Radar polygon from data-axes ----------------- */

    function renderRadar() {
        try {
            var shape = document.querySelector(".radar-shape");
            if (!shape) return;

            var center = (shape.getAttribute("data-center") || "120,105")
                .split(",").map(Number);
            var outer = (shape.getAttribute("data-outer") || "")
                .trim().split(/\s+/).map(function (pair) {
                    return pair.split(",").map(Number);
                });
            var axes = (shape.getAttribute("data-axes") || "")
                .split(",").map(Number);

            if (outer.length < 3 || axes.length !== outer.length) return;

            var cx = center[0], cy = center[1];
            var pts = outer.map(function (o, idx) {
                var v = Math.max(0, Math.min(100, axes[idx])) / 100;
                var x = cx + (o[0] - cx) * v;
                var y = cy + (o[1] - cy) * v;
                return x.toFixed(1) + "," + y.toFixed(1);
            });
            shape.setAttribute("points", pts.join(" "));
        } catch (e) { /* noop */ }
    }

    /* ---- Market line draw-in + tooltips --------------- */

    function initMarketChart() {
        try {
            var line = document.querySelector(".market-line");
            var area = document.querySelector(".market-area");
            var wrap = document.querySelector(".market-chart-wrap");
            var tip = document.getElementById("marketTip");
            if (!wrap || !tip) return;

            if (line && !prefersReduced && typeof line.getTotalLength === "function") {
                var len = line.getTotalLength();
                line.style.strokeDasharray = len;
                line.style.strokeDashoffset = len;
                line.style.transition = "stroke-dashoffset 1.4s cubic-bezier(0.2,0.7,0.2,1)";
                requestAnimationFrame(function () {
                    requestAnimationFrame(function () {
                        line.style.strokeDashoffset = "0";
                    });
                });
            }
            if (area) {
                requestAnimationFrame(function () { area.classList.add("viq-in"); });
            }

            if (wrap.dataset.tooltipBound === "true") return;
            wrap.dataset.tooltipBound = "true";

            function show(pt) {
                if (!pt) return;
                try {
                    var rect = wrap.getBoundingClientRect();
                    var pRect = pt.getBoundingClientRect();
                    var value = document.createElement("strong");
                    value.textContent = pt.getAttribute("data-value") || "";
                    tip.replaceChildren(
                        value,
                        document.createTextNode(pt.getAttribute("data-label") || "")
                    );
                    tip.style.left =
                        (pRect.left - rect.left + pRect.width / 2) + "px";
                    tip.style.top =
                        (pRect.top - rect.top - 10) + "px";
                    tip.classList.add("is-visible");
                } catch (e) { /* no tooltip if layout is unavailable */ }
            }

            function hide(pt, relatedTarget) {
                if (
                    pt &&
                    relatedTarget instanceof Element &&
                    pt.contains(relatedTarget)
                ) {
                    return;
                }
                tip.classList.remove("is-visible");
            }

            wrap.addEventListener("pointerover", function (event) {
                show(event.target.closest(".market-point"));
            });
            wrap.addEventListener("pointerout", function (event) {
                hide(
                    event.target.closest(".market-point"),
                    event.relatedTarget
                );
            });
            wrap.addEventListener("focusin", function (event) {
                show(event.target.closest(".market-point"));
            });
            wrap.addEventListener("focusout", function (event) {
                hide(
                    event.target.closest(".market-point"),
                    event.relatedTarget
                );
            });
        } catch (e) { /* noop */ }
    }

    window.addEventListener("ventureiq:market-chart-updated", initMarketChart);

    /* ---- Reveal-on-scroll ----------------------------- */

    var REVEAL_SELECTOR = [
        ".welcome-section",
        ".block-head",
        ".overview-card",
        ".dashboard-panel",
        ".ai-insight-card",
        ".exec-progress .exec-step"
    ].join(",");

    function initReveal() {
        var nodes = Array.prototype.slice.call(
            document.querySelectorAll(REVEAL_SELECTOR)
        );
        if (!nodes.length) return;

        if (prefersReduced || !("IntersectionObserver" in window)) {
            // No motion: run the value animations once, leave everything visible.
            document.querySelectorAll(".overview-value").forEach(function (el) {
                countUp(el, 1);
            });
            animateScoreRing();
            renderRadar();
            initMarketChart();
            return;
        }

        document.body.classList.add("viq-anim-ready");
        nodes.forEach(function (el, i) {
            el.classList.add("viq-reveal");
            el.style.transitionDelay = Math.min(i * 45, 320) + "ms";
        });

        var seen = false;

        var io = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (!entry.isIntersecting) return;
                var el = entry.target;
                el.classList.add("viq-in");
                io.unobserve(el);

                if (el.classList.contains("overview-card")) {
                    var v = el.querySelector(".overview-value");
                    if (v) countUp(v);
                }
                if (el.classList.contains("intelligence-panel")) {
                    animateScoreRing();
                    var rs = el.querySelector(".radar-shape");
                    if (rs) {
                        renderRadar();
                        requestAnimationFrame(function () {
                            rs.classList.add("viq-in");
                        });
                    }
                    el.querySelectorAll(".health-factor .factor-top strong")
                        .forEach(function (s) { countUp(s, 800); });
                }
                if (el.classList.contains("market-panel") && !seen) {
                    seen = true;
                    initMarketChart();
                }
            });
        }, { threshold: 0.16, rootMargin: "0px 0px -40px 0px" });

        nodes.forEach(function (el) { io.observe(el); });
    }

    ready(function () {
        try {
            initReveal();
        } catch (e) {
            // Absolute fallback: make sure nothing stays hidden.
            document.body.classList.remove("viq-anim-ready");
        }
    });
})();
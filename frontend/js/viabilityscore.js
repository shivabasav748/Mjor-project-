/* =========================================================
   VENTUREIQ — VIABILITY SCORE JAVASCRIPT
   ---------------------------------------------------------
   Handles:
   - Startup viability form validation
   - FastAPI prediction
   - Result rendering
   - Score animation
   - Individual assessment factors
   - Sidebar
   - Theme
   - Re-analysis
   - Navigation
   - Notifications
   - Search
   - User menu
========================================================= */

import { recordFeatureActivity } from "./feature-activity.js";

document.addEventListener("DOMContentLoaded", () => {

    console.log("VentureIQ Viability Score initialized successfully.");


    /* =====================================================
       ELEMENTS
    ===================================================== */

    const sidebar =
        document.getElementById("sidebar");

    const mobileMenu =
        document.getElementById("mobileMenu");

    const sidebarOverlay =
        document.getElementById("sidebarOverlay");

    const themeToggle =
        document.getElementById("themeToggle");

    const reanalyzeButton =
        document.getElementById("reanalyzeButton");

    const nextStepButton =
        document.getElementById("nextStepButton");

    const searchButton =
        document.getElementById("searchButton");

    const notificationButton =
        document.getElementById("notificationButton");

    const userMenu =
        document.getElementById("userMenu");

    const viabilityForm =
        document.getElementById("viabilityForm");

    const calculateButton =
        document.getElementById("calculateButton");

    const formMessage =
        document.getElementById("formMessage");

    const analysisResults =
        document.getElementById("analysisResults");

    const decisionResult =
        document.getElementById("decisionResult");

    const scoreValue =
        document.getElementById("scoreValue");

    const scoreProgress =
        document.getElementById("scoreProgress");

    const successProbability =
        document.getElementById("successProbability");

    const scoreBadge =
        document.getElementById("scoreBadge");

    const scoreHeadline =
        document.getElementById("scoreHeadline");

    const scoreDescription =
        document.getElementById("scoreDescription");

    const summaryTitle =
        document.getElementById("summaryTitle");

    const summaryDescription =
        document.getElementById("summaryDescription");

    const factorsGrid =
        document.getElementById("factorsGrid");

    const decisionTitle =
        document.getElementById("decisionTitle");

    const decisionDescription =
        document.getElementById("decisionDescription");


    /* =====================================================
       API CONFIGURATION
    ===================================================== */

    const API_BASE_URL =
        "http://127.0.0.1:8000";

    const VIABILITY_API_URL =
        `${API_BASE_URL}/api/viability/predict`;

    console.log(
        "Viability API:",
        VIABILITY_API_URL
    );


    /* =====================================================
       SCORE CONFIGURATION
    ===================================================== */

    let currentScore = 0;

    const scoreRadius = 76;

    const circumference =
        2 * Math.PI * scoreRadius;


    /* =====================================================
       INITIAL SCORE CIRCLE
    ===================================================== */

    if (scoreProgress) {

        scoreProgress.style.strokeDasharray =
            `${circumference}`;

        scoreProgress.style.strokeDashoffset =
            `${circumference}`;

    }


    /* =====================================================
       FORM MESSAGE
    ===================================================== */

    function setFormMessage(
        message,
        type = "error"
    ) {

        if (!formMessage) return;

        formMessage.textContent =
            message;

        formMessage.className =
            `form-message ${type}`;

    }


    /* =====================================================
       GET FORM VALUE
    ===================================================== */

    function getFieldValue(name) {

        const field =
            viabilityForm?.querySelector(
                `[name="${name}"]`
            );

        if (!field) {

            console.error(
                `VentureIQ: Field not found: ${name}`
            );

            return null;

        }

        return field.value.trim();

    }


    /* =====================================================
       REQUIRED FIELD VALIDATION
    ===================================================== */

    function validateRequiredFields() {

        if (!viabilityForm) {

            return {
                valid: false,
                message:
                    "Viability form was not found."
            };

        }


        const requiredFields = [

            "category_code",

            "is_top500",

            "funding_total_usd",

            "funding_rounds",

            "avg_participants",

            "relationships",

            "age_first_funding_year",

            "age_last_funding_year",

            "age_first_milestone_year",

            "age_last_milestone_year",

            "milestones"

        ];


        for (
            const fieldName
            of requiredFields
        ) {

            const field =
                viabilityForm.querySelector(
                    `[name="${fieldName}"]`
                );


            if (!field) {

                console.error(
                    `Missing form field: ${fieldName}`
                );

                return {
                    valid: false,
                    message:
                        `Form configuration error: ${fieldName} field is missing.`
                };

            }


            const value =
                field.value.trim();


            if (!value) {

                field.focus();

                return {
                    valid: false,
                    message:
                        `Please complete the "${getReadableFieldName(fieldName)}" field.`
                };

            }

        }


        return {
            valid: true,
            message: ""
        };

    }


    /* =====================================================
       READABLE FIELD NAMES
    ===================================================== */

    function getReadableFieldName(fieldName) {

        const names = {

            category_code:
                "Startup category",

            is_top500:
                "Top startup recognition",

            funding_total_usd:
                "Total funding raised",

            funding_rounds:
                "Funding rounds",

            avg_participants:
                "Average funding participants",

            relationships:
                "Business relationships",

            age_first_funding_year:
                "Age at first funding",

            age_last_funding_year:
                "Age at latest funding",

            age_first_milestone_year:
                "Age at first milestone",

            age_last_milestone_year:
                "Age at latest milestone",

            milestones:
                "Milestones achieved",

            has_VC:
                "VC investment",

            has_angel:
                "Angel investment",

            has_roundA:
                "Series A",

            has_roundB:
                "Series B",

            has_roundC:
                "Series C",

            has_roundD:
                "Series D",

            avg_participants:
                "Average funding participants",

            is_top500:
                "Top startup recognition"

        };


        return (
            names[fieldName] ||
            fieldName
        );

    }


    /* =====================================================
       NUMBER VALIDATION
    ===================================================== */

    function validateNumber(
        fieldName,
        minimum = 0
    ) {

        const field =
            viabilityForm?.querySelector(
                `[name="${fieldName}"]`
            );

        if (!field) {

            return {
                valid: false,
                message:
                    `${fieldName} field is missing.`
            };

        }


        const value =
            Number(field.value);


        if (!Number.isFinite(value)) {

            field.focus();

            return {
                valid: false,
                message:
                    `Please enter a valid number for "${getReadableFieldName(fieldName)}".`
            };

        }


        if (value < minimum) {

            field.focus();

            return {
                valid: false,
                message:
                    `"${getReadableFieldName(fieldName)}" cannot be negative.`
            };

        }


        return {
            valid: true,
            value
        };

    }


    /* =====================================================
       COLLECT PAYLOAD
    ===================================================== */

    function collectPayload() {

        const payload = {

            category_code:
                getFieldValue(
                    "category_code"
                ),

            is_top500:
                Number(
                    getFieldValue(
                        "is_top500"
                    )
                ),

            funding_total_usd:
                Number(
                    getFieldValue(
                        "funding_total_usd"
                    )
                ),

            funding_rounds:
                Number(
                    getFieldValue(
                        "funding_rounds"
                    )
                ),

            avg_participants:
                Number(
                    getFieldValue(
                        "avg_participants"
                    )
                ),

            relationships:
                Number(
                    getFieldValue(
                        "relationships"
                    )
                ),

            age_first_funding_year:
                Number(
                    getFieldValue(
                        "age_first_funding_year"
                    )
                ),

            age_last_funding_year:
                Number(
                    getFieldValue(
                        "age_last_funding_year"
                    )
                ),

            age_first_milestone_year:
                Number(
                    getFieldValue(
                        "age_first_milestone_year"
                    )
                ),

            age_last_milestone_year:
                Number(
                    getFieldValue(
                        "age_last_milestone_year"
                    )
                ),

            milestones:
                Number(
                    getFieldValue(
                        "milestones"
                    )
                ),

            has_VC:
                viabilityForm.querySelector(
                    '[name="has_VC"]'
                )?.checked
                    ? 1
                    : 0,

            has_angel:
                viabilityForm.querySelector(
                    '[name="has_angel"]'
                )?.checked
                    ? 1
                    : 0,

            has_roundA:
                viabilityForm.querySelector(
                    '[name="has_roundA"]'
                )?.checked
                    ? 1
                    : 0,

            has_roundB:
                viabilityForm.querySelector(
                    '[name="has_roundB"]'
                )?.checked
                    ? 1
                    : 0,

            has_roundC:
                viabilityForm.querySelector(
                    '[name="has_roundC"]'
                )?.checked
                    ? 1
                    : 0,

            has_roundD:
                viabilityForm.querySelector(
                    '[name="has_roundD"]'
                )?.checked
                    ? 1
                    : 0

        };


        return payload;

    }


    /* =====================================================
       VALIDATE PAYLOAD
    ===================================================== */

    function validatePayload(payload) {

        const numericFields = [

            "is_top500",

            "funding_total_usd",

            "funding_rounds",

            "avg_participants",

            "relationships",

            "age_first_funding_year",

            "age_last_funding_year",

            "age_first_milestone_year",

            "age_last_milestone_year",

            "milestones",

            "has_VC",

            "has_angel",

            "has_roundA",

            "has_roundB",

            "has_roundC",

            "has_roundD"

        ];


        if (!payload.category_code) {

            return {
                valid: false,
                message:
                    "Please select a startup category."
            };

        }


        if (
            payload.is_top500 !== 0 &&
            payload.is_top500 !== 1
        ) {

            return {
                valid: false,
                message:
                    "Please select whether your startup has top startup recognition."
            };

        }


        for (
            const field
            of numericFields
        ) {

            const value =
                payload[field];


            if (
                !Number.isFinite(value)
            ) {

                return {
                    valid: false,
                    message:
                        `Please enter a valid value for "${getReadableFieldName(field)}".`
                };

            }


            if (value < 0) {

                return {
                    valid: false,
                    message:
                        `"${getReadableFieldName(field)}" cannot be negative.`
                };

            }

        }


        return {
            valid: true
        };

    }


    /* =====================================================
       ANIMATE SCORE
    ===================================================== */

    function animateScore(targetScore) {

        if (
            !scoreValue ||
            !scoreProgress
        ) {

            return;

        }


        const numericTarget =
            Math.max(
                0,
                Math.min(
                    100,
                    Number(targetScore) || 0
                )
            );


        const duration = 1200;

        const startTime =
            performance.now();


        function updateScore(currentTime) {

            const elapsed =
                currentTime -
                startTime;


            const progress =
                Math.min(
                    elapsed /
                    duration,
                    1
                );


            const eased =
                1 -
                Math.pow(
                    1 - progress,
                    3
                );


            const current =
                numericTarget *
                eased;


            scoreValue.textContent =
                Math.round(current);


            const offset =
                circumference -
                (
                    current /
                    100
                ) *
                circumference;


            scoreProgress.style.strokeDashoffset =
                `${offset}`;


            if (
                progress < 1
            ) {

                requestAnimationFrame(
                    updateScore
                );

            } else {

                scoreValue.textContent =
                    numericTarget.toFixed(0);

            }

        }


        requestAnimationFrame(
            updateScore
        );

    }


    /* =====================================================
       ESCAPE HTML
    ===================================================== */

    function escapeHTML(value) {

        return String(value ?? "")
            .replace(
                /&/g,
                "&amp;"
            )
            .replace(
                /</g,
                "&lt;"
            )
            .replace(
                />/g,
                "&gt;"
            )
            .replace(
                /"/g,
                "&quot;"
            )
            .replace(
                /'/g,
                "&#039;"
            );

    }


    /* =====================================================
       FORMAT FACTOR IMPACT
    ===================================================== */

    function formatFactorImpact(
        impact
    ) {

        const numericImpact =
            Number(impact);


        if (
            !Number.isFinite(
                numericImpact
            )
        ) {

            return "0.00%";

        }


        /*
         * The API returns SHAP impact values
         * such as:
         *
         *  0.1316
         * -0.0152
         *
         * We display them as percentage-point
         * contributions:
         *
         *  0.1316  -> +13.16%
         * -0.0152  -> -1.52%
         */

        const percentage =
            numericImpact *
            100;


        return (
            percentage > 0
                ? `+${percentage.toFixed(2)}%`
                : `${percentage.toFixed(2)}%`
        );

    }


    /* =====================================================
       CREATE FACTOR CARD
    ===================================================== */

    function createFactorCard(
        item,
        direction
    ) {

        const impact =
            Number(
                item?.impact
            ) || 0;


        const label =
            item?.label ||
            item?.feature ||
            "Assessment factor";


        const isPositive =
            direction === "positive";


        const icon =
            isPositive
                ? "fa-check"
                : "fa-exclamation";


        const impactText =
            formatFactorImpact(
                impact
            );


        const safeLabel =
            escapeHTML(
                label
            );


        const explanation =
            isPositive
                ? "This factor supports the estimated success potential."
                : "This factor is an area that may need attention.";


        const safeExplanation =
            escapeHTML(
                explanation
            );


        return `

            <div
                class="factor-card ${direction}"
                data-impact="${impact}"
            >

                <div class="factor-header">

                    <div
                        class="factor-icon ${direction}"
                    >

                        <i
                            class="fa-solid ${icon}"
                        ></i>

                    </div>


                    <div
                        class="factor-content"
                    >

                        <strong>
                            ${safeLabel}
                        </strong>

                        <span>
                            ${
                                isPositive
                                    ? "Positive factor"
                                    : "Needs attention"
                            }
                        </span>

                    </div>


                    <b
                        class="factor-impact ${direction}"
                    >
                        ${impactText}
                    </b>

                </div>


                <div
                    class="factor-bar"
                    aria-hidden="true"
                >

                    <span
                        style="width:${Math.min(
                            Math.max(
                                Math.abs(
                                    impact
                                ) * 100,
                                8
                            ),
                            100
                        )}%;"
                    ></span>

                </div>


                <p>
                    ${safeExplanation}
                </p>

            </div>

        `;

    }


    /* =====================================================
       RENDER FACTORS
    ===================================================== */

    function renderFactors(
        positiveFactors = [],
        negativeFactors = []
    ) {

        if (!factorsGrid) {

            return;

        }


        const positive =
            Array.isArray(
                positiveFactors
            )
                ? positiveFactors
                : [];


        const negative =
            Array.isArray(
                negativeFactors
            )
                ? negativeFactors
                : [];


        /*
         * Show the strongest positive and
         * negative factors separately.
         */

        const topPositive =
            positive
                .filter(
                    item =>
                        Number(
                            item?.impact
                        ) > 0
                )
                .slice(
                    0,
                    5
                );


        const topNegative =
            negative
                .filter(
                    item =>
                        Number(
                            item?.impact
                        ) < 0
                )
                .slice(
                    0,
                    5
                );


        /*
         * If no factor information exists,
         * keep the existing HTML cards.
         */

        if (
            !topPositive.length &&
            !topNegative.length
        ) {

            console.log(
                "No assessment factor details returned."
            );

            return;

        }


        let html = "";


        /* ---------------------------------------------
           POSITIVE FACTORS
        --------------------------------------------- */

        if (
            topPositive.length
        ) {

            html += `

                <div class="factor-group positive-group">

                    <div class="factor-group-title">

                        <span class="factor-group-icon positive">

                            <i class="fa-solid fa-arrow-trend-up"></i>

                        </span>

                        <div>

                            <strong>
                                Positive factors
                            </strong>

                            <span>
                                Signals supporting this assessment
                            </span>

                        </div>

                    </div>


                    <div class="factor-group-list">

                        ${
                            topPositive
                                .map(
                                    item =>
                                        createFactorCard(
                                            item,
                                            "positive"
                                        )
                                )
                                .join("")
                        }

                    </div>

                </div>

            `;

        }


        /* ---------------------------------------------
           NEGATIVE FACTORS
        --------------------------------------------- */

        if (
            topNegative.length
        ) {

            html += `

                <div class="factor-group negative-group">

                    <div class="factor-group-title">

                        <span class="factor-group-icon negative">

                            <i class="fa-solid fa-arrow-trend-down"></i>

                        </span>

                        <div>

                            <strong>
                                Factors needing attention
                            </strong>

                            <span>
                                Signals that may reduce the assessment
                            </span>

                        </div>

                    </div>


                    <div class="factor-group-list">

                        ${
                            topNegative
                                .map(
                                    item =>
                                        createFactorCard(
                                            item,
                                            "negative"
                                        )
                                )
                                .join("")
                        }

                    </div>

                </div>

            `;

        }


        /* ---------------------------------------------
           INFORMATION NOTE
        --------------------------------------------- */

        html += `

            <div class="factor-information">

                <div class="factor-information-icon">

                    <i class="fa-solid fa-circle-info"></i>

                </div>

                <p>
                    These factors show which inputs influenced this individual assessment.
                </p>

            </div>

        `;


        factorsGrid.innerHTML =
            html;


        /*
         * Reconnect click interaction
         * because the cards were recreated.
         */

        setupFactorCards();

    }


    /* =====================================================
       RENDER RESULT
    ===================================================== */

    function renderResult(result) {

        console.log(
            "VentureIQ assessment result:",
            result
        );


        if (!result) {

            throw new Error(
                "The viability service returned an empty response."
            );

        }


        if (
            result.viability_score === undefined ||
            result.success_probability === undefined
        ) {

            console.error(
                "Unexpected API response:",
                result
            );


            throw new Error(
                "The assessment response does not contain a viability score."
            );

        }


        /* ---------------------------------------------
           SCORE
        --------------------------------------------- */

        currentScore =
            Math.max(
                0,
                Math.min(
                    100,
                    Number(
                        result.viability_score
                    ) || 0
                )
            );


        /* ---------------------------------------------
           PROBABILITY
        --------------------------------------------- */

        let probability =
            Number(
                result.success_probability
            );


        /*
         * Backend normally returns:
         *
         * 0.85
         *
         * Convert to:
         *
         * 85.0%
         */

        if (
            Number.isFinite(
                probability
            )
        ) {

            if (
                probability <= 1
            ) {

                probability *= 100;

            }

        } else {

            probability = 0;

        }


        probability =
            Math.max(
                0,
                Math.min(
                    100,
                    probability
                )
            );


        /* ---------------------------------------------
           RATING
        --------------------------------------------- */

        let rating;

        if (
            currentScore >= 75
        ) {

            rating =
                "High Viability";

        } else if (
            currentScore >= 50
        ) {

            rating =
                "Moderate Viability";

        } else {

            rating =
                "Needs Attention";

        }


        /* ---------------------------------------------
           SCORE VALUE
        --------------------------------------------- */

        if (scoreValue) {

            scoreValue.textContent =
                "0";

        }


        /* ---------------------------------------------
           SUCCESS PROBABILITY
        --------------------------------------------- */

        if (successProbability) {

            successProbability.textContent =
                `${probability.toFixed(1)}%`;

        }


        /* ---------------------------------------------
           SCORE BADGE
        --------------------------------------------- */

        if (scoreBadge) {

            scoreBadge.textContent =
                rating.toUpperCase();

        }


        /* ---------------------------------------------
           SCORE HEADLINE
        --------------------------------------------- */

        if (scoreHeadline) {

            scoreHeadline.textContent =
                rating;

        }


        /* ---------------------------------------------
           SCORE DESCRIPTION
        --------------------------------------------- */

        if (scoreDescription) {

            scoreDescription.textContent =
                "VentureIQ estimates startup success potential from patterns observed in historical startup data.";

        }


        /* ---------------------------------------------
           SUMMARY
        --------------------------------------------- */

        if (summaryTitle) {

            summaryTitle.textContent =
                "Why this score?";

        }


        if (summaryDescription) {

            summaryDescription.textContent =
                "The assessment highlights the inputs that most influenced your individual startup signal.";

        }


        /* ---------------------------------------------
           DECISION
        --------------------------------------------- */

        if (decisionTitle) {

            if (
                currentScore >= 75
            ) {

                decisionTitle.textContent =
                    "Strong signal — continue with focused validation.";

            } else if (
                currentScore >= 50
            ) {

                decisionTitle.textContent =
                    "Moderate signal — strengthen the areas needing attention.";

            } else {

                decisionTitle.textContent =
                    "Use this signal to focus your next validation steps.";

            }

        }


        if (decisionDescription) {

            decisionDescription.textContent =
                "This assessment is based on historical startup patterns and should support your decision-making alongside market research and founder judgment.";

        }


        /* ---------------------------------------------
           FACTORS
        --------------------------------------------- */

        renderFactors(
            result.positive_factors,
            result.negative_factors
        );


        /* ---------------------------------------------
           SHOW RESULTS
        --------------------------------------------- */

        if (analysisResults) {

            analysisResults.classList.remove(
                "is-hidden"
            );

        }


        if (decisionResult) {

            decisionResult.classList.remove(
                "is-hidden"
            );

        }


        /* ---------------------------------------------
           SCORE CIRCLE
        --------------------------------------------- */

        if (scoreProgress) {

            scoreProgress.style.strokeDashoffset =
                `${circumference}`;

            animateScore(
                currentScore
            );

        }


        /* ---------------------------------------------
           SCROLL TO RESULT
        --------------------------------------------- */

        setTimeout(
            () => {

                if (analysisResults) {

                    analysisResults.scrollIntoView({
                        behavior: "smooth",
                        block: "start"
                    });

                }

            },
            150
        );

    }


    /* =====================================================
       CALCULATE VIABILITY
    ===================================================== */

    if (viabilityForm) {

        viabilityForm.addEventListener(
            "submit",
            async event => {

                event.preventDefault();

                event.stopPropagation();


                console.log(
                    "VentureIQ: Calculate button clicked."
                );


                setFormMessage(
                    "",
                    ""
                );


                /* -----------------------------------------
                   REQUIRED FIELD CHECK
                ----------------------------------------- */

                const requiredCheck =
                    validateRequiredFields();


                if (
                    !requiredCheck.valid
                ) {

                    console.warn(
                        "Form validation failed:",
                        requiredCheck.message
                    );


                    setFormMessage(
                        requiredCheck.message,
                        "error"
                    );


                    return;

                }


                /* -----------------------------------------
                   PAYLOAD
                ----------------------------------------- */

                const payload =
                    collectPayload();


                console.log(
                    "VentureIQ assessment payload:",
                    payload
                );


                /* -----------------------------------------
                   PAYLOAD VALIDATION
                ----------------------------------------- */

                const payloadCheck =
                    validatePayload(
                        payload
                    );


                if (
                    !payloadCheck.valid
                ) {

                    console.warn(
                        "Payload validation failed:",
                        payloadCheck.message
                    );


                    setFormMessage(
                        payloadCheck.message,
                        "error"
                    );


                    return;

                }


                /* -----------------------------------------
                   LOADING STATE
                ----------------------------------------- */

                if (calculateButton) {

                    calculateButton.disabled =
                        true;

                    calculateButton.classList.add(
                        "loading"
                    );

                    calculateButton.innerHTML = `
                        <i class="fa-solid fa-spinner fa-spin"></i>
                        Calculating...
                    `;

                }


                setFormMessage(
                    "Calculating your assessment...",
                    "loading"
                );


                try {

                    console.log(
                        "Sending assessment request to:",
                        VIABILITY_API_URL
                    );


                    /* -------------------------------------
                       API REQUEST
                    ------------------------------------- */

                    const response =
                        await fetch(
                            VIABILITY_API_URL,
                            {
                                method: "POST",

                                headers: {

                                    "Content-Type":
                                        "application/json",

                                    "Accept":
                                        "application/json"

                                },

                                body:
                                    JSON.stringify(
                                        payload
                                    )

                            }
                        );


                    console.log(
                        "VentureIQ API status:",
                        response.status
                    );


                    /* -------------------------------------
                       READ RESPONSE
                    ------------------------------------- */

                    const responseText =
                        await response.text();


                    console.log(
                        "VentureIQ raw assessment response:",
                        responseText
                    );


                    let result;


                    try {

                        result =
                            responseText
                                ? JSON.parse(
                                    responseText
                                )
                                : {};

                    } catch (
                        parseError
                    ) {

                        console.error(
                            "Failed to parse assessment response:",
                            parseError
                        );


                        throw new Error(
                            "The backend returned an invalid response."
                        );

                    }


                    /* -------------------------------------
                       HTTP ERROR
                    ------------------------------------- */

                    if (
                        !response.ok
                    ) {

                        console.error(
                            "VentureIQ API error:",
                            result
                        );


                        let errorMessage =
                            "The assessment service could not process this request.";


                        if (
                            result.detail
                        ) {

                            if (
                                Array.isArray(
                                    result.detail
                                )
                            ) {

                                errorMessage =
                                    result.detail
                                        .map(
                                            error =>
                                                error.msg ||
                                                "Invalid field"
                                        )
                                        .join(
                                            " | "
                                        );

                            } else {

                                errorMessage =
                                    String(
                                        result.detail
                                    );

                            }

                        }


                        throw new Error(
                            errorMessage
                        );

                    }


                    /* -------------------------------------
                       RENDER RESULT
                    ------------------------------------- */

                    renderResult(
                        result
                    );

                    recordFeatureActivity({
                        featureKey: "viability",
                        title: "Viability analysis completed",
                        summary: `Startup viability score: ${currentScore}/100.`,
                        score: currentScore
                    }).catch(error => {
                        console.error("Unable to save viability activity:", error);
                    });


                    setFormMessage(
                        "Assessment complete. Your VentureIQ viability score is ready.",
                        "success"
                    );


                    console.log(
                        "VentureIQ viability assessment completed successfully."
                    );

                } catch (
                    error
                ) {

                    console.error(
                        "VentureIQ assessment failed:",
                        error
                    );


                    let message =
                        "Unable to calculate the viability score.";


                    if (
                        error &&
                        error.message
                    ) {

                        message =
                            error.message;

                    }


                    /* ---------------------------------
                       CONNECTION ERROR
                    --------------------------------- */

                    if (
                        error instanceof
                            TypeError &&
                        (
                            error.message
                                .toLowerCase()
                                .includes(
                                    "fetch"
                                ) ||
                            error.message
                                .toLowerCase()
                                .includes(
                                    "network"
                                )
                        )
                    ) {

                        message =
                            "Cannot connect to the VentureIQ backend. Make sure FastAPI is running on http://127.0.0.1:8000.";

                    }


                    setFormMessage(
                        message,
                        "error"
                    );

                } finally {

                    /* ---------------------------------
                       RESTORE BUTTON
                    --------------------------------- */

                    if (calculateButton) {

                        calculateButton.disabled =
                            false;

                        calculateButton.classList.remove(
                            "loading"
                        );

                        calculateButton.innerHTML = `
                            <i class="fa-solid fa-gauge-high"></i>
                            Calculate Viability Score
                        `;

                    }

                }

            }
        );

    } else {

        console.error(
            "VentureIQ: viabilityForm was not found."
        );

    }


    /* =====================================================
       MOBILE SIDEBAR
    ===================================================== */

    function openSidebar() {

        if (!sidebar) return;


        sidebar.classList.add(
            "open"
        );


        if (sidebarOverlay) {

            sidebarOverlay.classList.add(
                "active"
            );

        }


        document.body.style.overflow =
            "hidden";

    }


    function closeSidebar() {

        if (!sidebar) return;


        sidebar.classList.remove(
            "open"
        );


        if (sidebarOverlay) {

            sidebarOverlay.classList.remove(
                "active"
            );

        }


        document.body.style.overflow =
            "";

    }


    if (mobileMenu) {

        mobileMenu.addEventListener(
            "click",
            () => {

                if (
                    sidebar?.classList.contains(
                        "open"
                    )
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
       THEME TOGGLE
    ===================================================== */

    const savedTheme =
        localStorage.getItem(
            "ventureiq-theme"
        );


    if (
        savedTheme === "light"
    ) {

        document.body.classList.add(
            "light-theme"
        );

    }


    function updateThemeIcon() {

        if (!themeToggle) return;


        const icon =
            themeToggle.querySelector(
                "i"
            );


        if (!icon) return;


        if (
            document.body.classList.contains(
                "light-theme"
            )
        ) {

            icon.classList.remove(
                "fa-sun"
            );

            icon.classList.add(
                "fa-moon"
            );

        } else {

            icon.classList.remove(
                "fa-moon"
            );

            icon.classList.add(
                "fa-sun"
            );

        }

    }


    updateThemeIcon();


    if (themeToggle) {

        themeToggle.addEventListener(
            "click",
            () => {

                document.body.classList.toggle(
                    "light-theme"
                );


                const theme =
                    document.body.classList.contains(
                        "light-theme"
                    )
                        ? "light"
                        : "dark";


                localStorage.setItem(
                    "ventureiq-theme",
                    theme
                );


                updateThemeIcon();

            }
        );

    }


    /* =====================================================
       RE-ANALYZE BUTTON
    ===================================================== */

    if (reanalyzeButton) {

        reanalyzeButton.addEventListener(
            "click",
            () => {

                if (
                    reanalyzeButton.classList.contains(
                        "loading"
                    )
                ) {

                    return;

                }


                reanalyzeButton.classList.add(
                    "loading"
                );


                reanalyzeButton.innerHTML = `
                    <i class="fa-solid fa-rotate fa-spin"></i>
                    Analyzing...
                `;


                if (scoreProgress) {

                    scoreProgress.style.strokeDashoffset =
                        `${circumference}`;

                }


                if (scoreValue) {

                    scoreValue.textContent =
                        "0";

                }


                setTimeout(
                    () => {

                        animateScore(
                            currentScore
                        );


                        reanalyzeButton.innerHTML = `
                            <i class="fa-solid fa-check"></i>
                            Analysis Updated
                        `;


                        reanalyzeButton.classList.remove(
                            "loading"
                        );


                        setTimeout(
                            () => {

                                reanalyzeButton.innerHTML = `
                                    <i class="fa-solid fa-rotate"></i>
                                    Re-analyze
                                `;

                            },
                            1800
                        );

                    },
                    1500
                );

            }
        );

    }


    /* =====================================================
       NEXT STEP BUTTON
    ===================================================== */

    if (nextStepButton) {

        nextStepButton.addEventListener(
            "click",
            () => {

                const factorsSection =
                    document.querySelector(
                        ".factors-section"
                    );


                if (factorsSection) {

                    factorsSection.scrollIntoView({
                        behavior: "smooth",
                        block: "start"
                    });

                }


                nextStepButton.innerHTML = `
                    Exploring
                    <i class="fa-solid fa-arrow-down"></i>
                `;


                setTimeout(
                    () => {

                        nextStepButton.innerHTML = `
                            Next step
                            <i class="fa-solid fa-arrow-right"></i>
                        `;

                    },
                    1200
                );

            }
        );

    }


    /* =====================================================
       SEARCH BUTTON
    ===================================================== */

    if (searchButton) {

        searchButton.addEventListener(
            "click",
            () => {

                let searchBox =
                    document.querySelector(
                        ".viability-search-box"
                    );


                if (searchBox) {

                    searchBox.classList.toggle(
                        "active"
                    );


                    if (
                        searchBox.classList.contains(
                            "active"
                        )
                    ) {

                        searchBox
                            .querySelector(
                                "input"
                            )
                            ?.focus();

                    }


                    return;

                }


                searchBox =
                    document.createElement(
                        "div"
                    );


                searchBox.className =
                    "viability-search-box";


                searchBox.innerHTML = `

                    <div class="search-inner">

                        <i class="fa-solid fa-magnifying-glass"></i>

                        <input
                            type="text"
                            placeholder="Search VentureIQ..."
                            aria-label="Search VentureIQ"
                        >

                        <button
                            type="button"
                            class="close-search"
                            aria-label="Close search"
                        >

                            <i class="fa-solid fa-xmark"></i>

                        </button>

                    </div>

                `;


                document.body.appendChild(
                    searchBox
                );


                requestAnimationFrame(
                    () => {

                        searchBox.classList.add(
                            "active"
                        );

                    }
                );


                const input =
                    searchBox.querySelector(
                        "input"
                    );


                const closeButton =
                    searchBox.querySelector(
                        ".close-search"
                    );


                input?.focus();


                closeButton?.addEventListener(
                    "click",
                    () => {

                        searchBox.classList.remove(
                            "active"
                        );


                        setTimeout(
                            () => {

                                searchBox.remove();

                            },
                            250
                        );

                    }
                );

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

                let notificationPanel =
                    document.querySelector(
                        ".viability-notification-panel"
                    );


                if (notificationPanel) {

                    notificationPanel.classList.toggle(
                        "active"
                    );

                    return;

                }


                notificationPanel =
                    document.createElement(
                        "div"
                    );


                notificationPanel.className =
                    "viability-notification-panel";


                notificationPanel.innerHTML = `

                    <div class="notification-panel-header">

                        <div>

                            <span>
                                VENTUREIQ
                            </span>

                            <strong>
                                Notifications
                            </strong>

                        </div>

                        <button
                            type="button"
                            class="close-notifications"
                            aria-label="Close notifications"
                        >

                            <i class="fa-solid fa-xmark"></i>

                        </button>

                    </div>


                    <div class="notification-item">

                        <div class="notification-item-icon">

                            <i class="fa-solid fa-gauge-high"></i>

                        </div>

                        <div>

                            <strong>
                                Viability assessment ready
                            </strong>

                            <span>
                                Complete an assessment to generate your startup signal.
                            </span>

                        </div>

                    </div>


                    <div class="notification-item">

                        <div class="notification-item-icon">

                            <i class="fa-solid fa-chart-line"></i>

                        </div>

                        <div>

                            <strong>
                                Market signal detected
                            </strong>

                            <span>
                                Review your startup intelligence signals.
                            </span>

                        </div>

                    </div>


                    <div class="notification-empty">

                        <i class="fa-regular fa-bell"></i>

                        <span>
                            You're all caught up.
                        </span>

                    </div>

                `;


                document.body.appendChild(
                    notificationPanel
                );


                requestAnimationFrame(
                    () => {

                        notificationPanel.classList.add(
                            "active"
                        );

                    }
                );


                const closeNotifications =
                    notificationPanel.querySelector(
                        ".close-notifications"
                    );


                closeNotifications?.addEventListener(
                    "click",
                    () => {

                        notificationPanel.classList.remove(
                            "active"
                        );

                    }
                );

            }
        );

    }


    /* =====================================================
       USER MENU
    ===================================================== */

    if (userMenu) {

        userMenu.addEventListener(
            "click",
            () => {

                let menu =
                    document.querySelector(
                        ".viability-user-menu"
                    );


                if (menu) {

                    menu.classList.toggle(
                        "active"
                    );

                    return;

                }


                menu =
                    document.createElement(
                        "div"
                    );


                menu.className =
                    "viability-user-menu";


                menu.innerHTML = `

                    <div class="user-menu-header">

                        <div class="user-menu-avatar">
                            S
                        </div>

                        <div>

                            <strong>
                                Sampada
                            </strong>

                            <span>
                                Founder workspace
                            </span>

                        </div>

                    </div>


                    <button type="button">

                        <i class="fa-solid fa-user"></i>

                        Profile

                    </button>


                    <button type="button">

                        <i class="fa-solid fa-sliders"></i>

                        Settings

                    </button>


                    <button
                        type="button"
                        class="logout-option"
                    >

                        <i class="fa-solid fa-arrow-right-from-bracket"></i>

                        Log out

                    </button>

                `;


                document.body.appendChild(
                    menu
                );


                requestAnimationFrame(
                    () => {

                        menu.classList.add(
                            "active"
                        );

                    }
                );


                const logout =
                    menu.querySelector(
                        ".logout-option"
                    );


                logout?.addEventListener(
                    "click",
                    () => {

                        const confirmLogout =
                            confirm(
                                "Are you sure you want to log out?"
                            );


                        if (
                            confirmLogout
                        ) {

                            window.location.href =
                                "../login.html";

                        }

                    }
                );

            }
        );

    }


    /* =====================================================
       FACTOR CARD INTERACTION
    ===================================================== */

    function setupFactorCards() {

        const factorCards =
            document.querySelectorAll(
                ".factor-card"
            );


        factorCards.forEach(
            card => {

                card.addEventListener(
                    "click",
                    () => {

                        document
                            .querySelectorAll(
                                ".factor-card"
                            )
                            .forEach(
                                item => {

                                    item.classList.remove(
                                        "selected"
                                    );

                                }
                            );


                        card.classList.add(
                            "selected"
                        );

                    }
                );

            }
        );

    }


    setupFactorCards();


    /* =====================================================
       SIDEBAR NAVIGATION
    ===================================================== */

    const navItems =
        document.querySelectorAll(
            ".nav-item"
        );


    navItems.forEach(
        item => {

            item.addEventListener(
                "click",
                function(event) {

                    const href =
                        this.getAttribute(
                            "href"
                        );


                    if (
                        !href ||
                        href === "#"
                    ) {

                        event.preventDefault();

                    }


                    navItems.forEach(
                        nav => {

                            nav.classList.remove(
                                "active"
                            );

                        }
                    );


                    this.classList.add(
                        "active"
                    );


                    if (
                        window.innerWidth <= 900
                    ) {

                        closeSidebar();

                    }

                }
            );

        }
    );


    /* =====================================================
       UPGRADE CARD
    ===================================================== */

    const upgradeButton =
        document.querySelector(
            ".upgrade-card button"
        );


    if (upgradeButton) {

        upgradeButton.addEventListener(
            "click",
            () => {

                upgradeButton.innerHTML = `
                    Exploring
                    <i class="fa-solid fa-arrow-right"></i>
                `;


                setTimeout(
                    () => {

                        upgradeButton.innerHTML = `
                            Explore
                            <i class="fa-solid fa-arrow-right"></i>
                        `;

                    },
                    1200
                );

            }
        );

    }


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
       ESCAPE KEY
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

});
// Facebook Ads ROI Calculator - Budget Optimizer
document.addEventListener('DOMContentLoaded', () => {
    const calculateBtn = document.getElementById('calculateBtn');
    calculateBtn.addEventListener('click', calculateROI);

    // Allow Enter key to trigger calculation
    document.querySelectorAll('input').forEach(input => {
        input.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') calculateROI();
        });
    });
});

function calculateROI() {
    // Get input values
    const adSpend = parseFloat(document.getElementById('adSpend').value) || 0;
    const revenue = parseFloat(document.getElementById('revenue').value) || 0;
    const conversions = parseInt(document.getElementById('conversions').value) || 0;
    const clicks = parseInt(document.getElementById('clicks').value) || 0;
    const impressions = parseInt(document.getElementById('impressions').value) || 0;
    const targetROI = parseFloat(document.getElementById('targetROI').value) || 200;

    // Validation
    if (adSpend <= 0) {
        alert('Please enter your total ad spend (must be greater than 0).');
        return;
    }
    if (revenue < 0) {
        alert('Revenue cannot be negative.');
        return;
    }

    // Calculate metrics
    const profit = revenue - adSpend;
    const roi = ((revenue - adSpend) / adSpend) * 100;
    const cpc = clicks > 0 ? adSpend / clicks : 0;
    const cpa = conversions > 0 ? adSpend / conversions : 0;
    const ctr = impressions > 0 ? (clicks / impressions) * 100 : 0;
    const conversionRate = clicks > 0 ? (conversions / clicks) * 100 : 0;
    const revenuePerConversion = conversions > 0 ? revenue / conversions : 0;

    // Display results
    displayResults({
        roi, profit, cpc, cpa, ctr, conversionRate,
        revenuePerConversion, adSpend, revenue,
        conversions, clicks, impressions, targetROI
    });
}

function displayResults(metrics) {
    const { roi, profit, cpc, cpa, ctr, conversionRate,
        revenuePerConversion, adSpend, revenue, targetROI } = metrics;

    // Show results section
    document.getElementById('placeholder').style.display = 'none';
    document.getElementById('resultsContent').style.display = 'block';

    // Update ROI card
    const roiValue = document.getElementById('roiValue');
    roiValue.textContent = roi.toFixed(1) + '%';

    // Update ROI card color based on performance
    const roiCard = document.getElementById('roiCard');
    if (roi >= targetROI) {
        roiCard.style.background = 'linear-gradient(135deg, #00c853, #2e7d32)';
    } else if (roi >= 100) {
        roiCard.style.background = 'linear-gradient(135deg, #1877F2, #4a90d9)';
    } else if (roi >= 0) {
        roiCard.style.background = 'linear-gradient(135deg, #ff9800, #e65100)';
    } else {
        roiCard.style.background = 'linear-gradient(135deg, #f44336, #c62828)';
    }

    // ROI bar (cap at 100% width for display, based on target)
    const barWidth = Math.min(Math.max((roi / targetROI) * 100, 0), 100);
    document.getElementById('roiBar').style.width = barWidth + '%';

    // Update metrics
    document.getElementById('cpcValue').textContent = '$' + cpc.toFixed(2);
    document.getElementById('cpaValue').textContent = '$' + cpa.toFixed(2);
    document.getElementById('ctrValue').textContent = ctr.toFixed(2) + '%';
    document.getElementById('convRateValue').textContent = conversionRate.toFixed(2) + '%';
    document.getElementById('rpcValue').textContent = '$' + revenuePerConversion.toFixed(2);
    document.getElementById('profitValue').textContent = (profit >= 0 ? '+$' : '-$') + Math.abs(profit).toFixed(2);

    // Generate recommendation
    const recommendation = generateRecommendation(metrics);
    displayRecommendation(recommendation, metrics);
}

function generateRecommendation(metrics) {
    const { roi, ctr, conversionRate, cpa, revenuePerConversion, targetROI, adSpend } = metrics;

    let action, level, reasons = [], suggestions = [], budgetChange = 0;

    // Decision logic based on multiple factors
    const roiScore = roi >= targetROI ? 3 : roi >= 100 ? 2 : roi >= 0 ? 1 : 0;
    const ctrScore = ctr >= 2 ? 3 : ctr >= 1 ? 2 : ctr >= 0.5 ? 1 : 0;
    const convScore = conversionRate >= 5 ? 3 : conversionRate >= 2 ? 2 : conversionRate >= 1 ? 1 : 0;
    const profitabilityScore = revenuePerConversion > cpa * 2 ? 3 : revenuePerConversion > cpa ? 2 : revenuePerConversion > cpa * 0.5 ? 1 : 0;

    const totalScore = roiScore + ctrScore + convScore + profitabilityScore;

    if (totalScore >= 10) {
        // Excellent performance - strongly increase
        action = 'INCREASE BUDGET';
        level = 'increase';
        budgetChange = 50; // Suggest 50% increase
        reasons = [
            `Your ROI of ${roi.toFixed(1)}% exceeds your target of ${targetROI}%`,
            `Strong conversion rate indicates efficient ad targeting`,
            `Revenue per conversion ($${revenuePerConversion.toFixed(2)}) significantly exceeds cost per acquisition ($${cpa.toFixed(2)})`,
            `Your ads are highly profitable - scaling up should maintain returns`
        ];
        suggestions = [
            `Increase daily budget by 30-50% ($${(adSpend * 0.3).toFixed(2)} - $${(adSpend * 0.5).toFixed(2)} more)`,
            `Consider expanding to similar audience segments (Lookalike audiences)`,
            `Test increasing bid amounts by 20% for better placements`,
            `Duplicate top-performing ad sets with slight variations`,
            `Explore new ad placements (Stories, Reels, Marketplace)`
        ];
    } else if (totalScore >= 7) {
        // Good performance - moderately increase
        action = 'INCREASE BUDGET';
        level = 'increase';
        budgetChange = 25;
        reasons = [
            `Your ROI of ${roi.toFixed(1)}% shows profitable campaigns`,
            `Metrics indicate room for growth with careful scaling`,
            `Your cost efficiency allows for controlled budget expansion`
        ];
        suggestions = [
            `Increase budget by 20-30% ($${(adSpend * 0.2).toFixed(2)} - $${(adSpend * 0.3).toFixed(2)} more)`,
            `Scale gradually - increase by 20% every 3-4 days`,
            `Monitor frequency to avoid ad fatigue`,
            `Test new creative variations to maintain performance`,
            `Consider retargeting campaigns for higher conversion rates`
        ];
    } else if (totalScore >= 5) {
        // Moderate performance - maintain and optimize
        action = 'MAINTAIN BUDGET';
        level = 'maintain';
        budgetChange = 0;
        reasons = [
            `Your ROI of ${roi.toFixed(1)}% shows potential but hasn't reached target (${targetROI}%)`,
            `Some metrics are performing well while others need improvement`,
            `Budget increase would be risky without optimization first`
        ];
        suggestions = [
            `Keep current budget while optimizing ad creative and targeting`,
            `A/B test different ad copies and images`,
            `Review audience targeting - narrow down to best-performing segments`,
            `Optimize landing pages to improve conversion rate`,
            `Check ad scheduling - run ads during peak conversion hours`,
            `Reallocate budget from underperforming ad sets to top performers`
        ];
    } else if (totalScore >= 3) {
        // Poor performance - decrease and optimize
        action = 'DECREASE BUDGET';
        level = 'decrease';
        budgetChange = -30;
        reasons = [
            `Your ROI of ${roi.toFixed(1)}% is below profitable levels`,
            `Cost per acquisition ($${cpa.toFixed(2)}) is high relative to revenue per conversion`,
            `Current ad spend is not generating sufficient returns`
        ];
        suggestions = [
            `Reduce budget by 25-40% ($${(adSpend * 0.25).toFixed(2)} - $${(adSpend * 0.4).toFixed(2)} less)`,
            `Pause all ad sets with CPA above $${(revenuePerConversion * 0.7).toFixed(2)}`,
            `Revamp ad creative - current ads aren't resonating with audience`,
            `Tighten audience targeting to most engaged segments`,
            `Review and fix landing page conversion issues`,
            `Consider testing entirely new campaign objectives`
        ];
    } else {
        // Very poor - significantly decrease or pause
        action = 'PAUSE & RESTRUCTURE';
        level = 'decrease';
        budgetChange = -60;
        reasons = [
            `Your ROI of ${roi.toFixed(1)}% indicates ads are losing money`,
            `Multiple metrics are underperforming significantly`,
            `Continuing at current spend will increase losses`
        ];
        suggestions = [
            `Immediately reduce budget by 50-70% or pause campaigns`,
            `Analyze competitor ads for better creative inspiration`,
            `Rebuild audience targeting from scratch using customer data`,
            `Redesign landing pages with focus on conversion optimization`,
            `Start with small test budgets ($5-10/day) to find winning combinations`,
            `Consider hiring a Facebook Ads specialist for audit`,
            `Review product-market fit and offer positioning`
        ];
    }

    return { action, level, reasons, suggestions, budgetChange, totalScore };
}

function displayRecommendation(rec, metrics) {
    const { action, level, reasons, suggestions, budgetChange } = rec;
    const { adSpend, roi, targetROI } = metrics;

    // Badge
    const badge = document.getElementById('recommendationBadge');
    const emoji = level === 'increase' ? '⬆️' : level === 'maintain' ? '➡️' : '⬇️';
    badge.className = `recommendation-badge ${level}`;
    badge.innerHTML = `${emoji} ${action}`;

    // Recommendation text
    const text = document.getElementById('recommendationText');
    text.innerHTML = reasons.map(r => `<p>• ${r}</p>`).join('');

    // Details
    const details = document.getElementById('recommendationDetails');
    details.innerHTML = `
        <strong>Action Steps:</strong>
        <ul>
            ${suggestions.map(s => `<li>${s}</li>`).join('')}
        </ul>
    `;

    // Budget breakdown
    const breakdown = document.getElementById('budgetBreakdown');
    const suggestedBudget = adSpend + (adSpend * budgetChange / 100);
    const budgetDiff = suggestedBudget - adSpend;

    breakdown.innerHTML = `
        <div class="budget-item">
            <span class="label">Current Ad Spend</span>
            <span class="value">$${adSpend.toFixed(2)}</span>
        </div>
        <div class="budget-item">
            <span class="label">Current ROI</span>
            <span class="value ${roi >= 0 ? 'positive' : 'negative'}">${roi.toFixed(1)}%</span>
        </div>
        <div class="budget-item">
            <span class="label">Target ROI</span>
            <span class="value">${targetROI}%</span>
        </div>
        <div class="budget-item">
            <span class="label">Budget Change</span>
            <span class="value ${budgetChange >= 0 ? 'positive' : 'negative'}">${budgetChange >= 0 ? '+' : ''}${budgetChange}%</span>
        </div>
        <div class="budget-item">
            <span class="label">Recommended Budget</span>
            <span class="value ${budgetDiff >= 0 ? 'positive' : 'negative'}">$${suggestedBudget.toFixed(2)}</span>
        </div>
    `;

    // Update recommendation card border color
    const card = document.getElementById('recommendationCard');
    if (level === 'increase') {
        card.style.borderColor = '#00c853';
        card.style.background = '#f1f8e9';
    } else if (level === 'maintain') {
        card.style.borderColor = '#ff9800';
        card.style.background = '#fff8e1';
    } else {
        card.style.borderColor = '#f44336';
        card.style.background = '#fce4ec';
    }
}

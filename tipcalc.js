const billAmountInput=document.getElementById("billAmount");
const partySizeInput=document.getElementById("partySize");
const customTipInput=document.getElementById("customTip");
const tipOptions=document.getElementById("tipOptions");
const billError=document.getElementById("billError");
const partyError=document.getElementById("partyError");
const tipError=document.getElementById("tipError");
const partyLabelNote =document.getElementById("partyLabelNote");
const splitToggle =document.getElementById("splitToggle");
const splitStatus =document.getElementById("splitStatus");
const modeToggle=document.getElementById("modeToggle");
const resultsTag = document.getElementById("resultsTag");
const perPersonTotal = document.getElementById("perPersonTotal");
const perPersonTip=document.getElementById("perPersonTip");
const perPersonBase= document.getElementById("perPersonBase");
const effectivePerPerson = document.getElementById("effectivePerPerson");
const totalBill = document.getElementById("totalBill");
const totalTip=document.getElementById("totalTip");
const billBase=document.getElementById("billBase");
const percentBadge= document.getElementById("percentBadge");
const metricChip=document.getElementById("metricChip");
const kindnessScore=document.getElementById("kindnessScore");
const resetBtn = document.getElementById("resetBtn");
let activeTipButton=null;
let splitEnabled =false;
let zenMode=false;
function parseValue(input) {
  const value = parseFloat(input.value);
  return Number.isFinite(value) ? value : 0;
}
function getSelectedTip() {
  const customValue=parseFloat(customTipInput.value);
  if (Number.isFinite(customValue) && customValue >= 0) {
    return customValue;
  }
  if (activeTipButton) {
    return parseFloat(activeTipButton.dataset.tip);
  }
  return 0;
}
function formatAmount(value) {
  return value.toFixed(2);
}
function updatePartyLabel(size) {
  if (size<=1) {
    partyLabelNote.textContent="Solo";
  } else if (size===2) {
    partyLabelNote.textContent="You + 1 friend";
  } else {
    partyLabelNote.textContent=size+" people";
  }
}

function updateResults() {
  const bill=parseValue(billAmountInput);
  const rawParty=parseValue(partySizeInput);
  const partySize=rawParty>0 ? Math.floor(rawParty) : 0;
  const tipPercent=getSelectedTip();

  let hasError= false;
  billError.textContent= "";
  billError.classList.remove("visible");
  partyError.textContent="";
  partyError.classList.remove("visible");
  tipError.textContent="";
  tipError.classList.remove("visible");

  if (bill<=0) {
    billError.textContent = "Enter a bill greater than 0.";
    billError.classList.add("visible");
    hasError =true;
  }

  if (partySize<=0) {
    partyError.textContent= "Number of people must be at least 1.";
    partyError.classList.add("visible");
    hasError= true;
  }

  if (tipPercent<0) {
    tipError.textContent="Tip cannot be negative.";
    tipError.classList.add("visible");
    hasError = true;
  }

  updatePartyLabel(partySize|| 1);

  if (hasError) {
    resultsTag.textContent="Fix errors to continue";
    perPersonTotal.innerHTML="<span>₹</span>0.00";
    perPersonTip.textContent="Tip: ₹0.00";
    perPersonBase.textContent= "Base: ₹0.00";
    effectivePerPerson.textContent="0 people sharing";
    totalBill.innerHTML= "<span>₹</span>0.00";
    totalTip.textContent= "Tip total: ₹0.00";
    billBase.textContent="Bill: ₹0.00";
    percentBadge.textContent="Tip: 0%";
    kindnessScore.innerHTML="<span>Score</span>0.0";
    return;
  }

  const tipAmount=bill*(tipPercent/100);
  const billWithTip= bill +tipAmount;
  const actualParty=splitEnabled ?partySize: 1;
  const perPersonBaseValue=bill/actualParty;
  const perPersonTipValue=tipAmount/actualParty;
  const perPersonTotalValue=perPersonBaseValue + perPersonTipValue;

  perPersonTotal.innerHTML="<span>₹</span>"+formatAmount(perPersonTotalValue);
  perPersonTip.textContent="Tip: ₹"+formatAmount(perPersonTipValue);
  perPersonBase.textContent="Base: ₹"+formatAmount(perPersonBaseValue);
  effectivePerPerson.textContent=actualParty + " paying " + (splitEnabled ? "equally" : "(no split)");

  totalBill.innerHTML="<span>₹</span>"+formatAmount(billWithTip);
  totalTip.textContent="Tip total: ₹"+formatAmount(tipAmount);
  billBase.textContent="Bill: ₹"+formatAmount(bill);
  percentBadge.textContent="Tip: "+tipPercent+"%";

  const kindness=tipPercent /20;
  const bounded=Math.max(0,Math.min(5,kindness));
  kindnessScore.innerHTML="<span>Score</span>"+bounded.toFixed(1);

  if (bill>0&&tipPercent >0) {
    if (tipPercent<8) {
      resultsTag.textContent="Quite modest";
    } else if (tipPercent<13) {
      resultsTag.textContent="Nice & fair";
    } else if (tipPercent<18) {
      resultsTag.textContent="Very kind";
    } else {
      resultsTag.textContent="You are a legend";
    }
  } else if (bill>0) {
    resultsTag.textContent="No tip added yet";
  } else {
    resultsTag.textContent="Waiting for input";
  }

  if (splitEnabled) {
    metricChip.textContent= "Split between " + actualParty;
  } else {
    metricChip.textContent="Solo focus";
  }
}

function handleTipButtonClick(event) {
  const target=event.target;
  if (!target.classList.contains("tip-pill") ||target.classList.contains("tip-pill-input")) {
    return;
  }
  if (activeTipButton===target) {
    target.classList.remove("tip-pill-active");
    activeTipButton=null;
  } else {
    if (activeTipButton) {
    activeTipButton.classList.remove("tip-pill-active");
    }
    target.classList.add("tip-pill-active");
    activeTipButton =target;
    customTipInput.value= "";
  }
  updateResults();
}
function handleCustomTipInput() {
  if (activeTipButton) {
    activeTipButton.classList.remove("tip-pill-active");
    activeTipButton=null;
  }
  updateResults();
}
function toggleSplit() {
  splitEnabled=!splitEnabled;
  splitToggle.classList.toggle("active", splitEnabled);
  if (splitEnabled) {
    splitStatus.textContent="On · Split between everyone";
  } else {
    splitStatus.textContent="Off · You pay full amount";
  }
  updateResults();
}
function toggleMode() {
  zenMode=!zenMode;
  modeToggle.classList.toggle("knob-right", zenMode);
  document.body.style.background= zenMode
    ? "radial-gradient(circle at top left, #822011, #020617 50%, #0f172a)"
    : "radial-gradient(circle at top left, #5b21ff, #020617 50%, #0f172a)";
}
function resetForm() {
  billAmountInput.value="";
  partySizeInput.value="";
  customTipInput.value="";
  if (activeTipButton) {activeTipButton.classList.remove("tip-pill-active");
    activeTipButton=null;
  }
  splitEnabled=false;
  splitToggle.classList.remove("active");
  splitStatus.textContent="Off · You pay full amount";
  billError.textContent="";
  billError.classList.remove("visible");
  partyError.textContent="";
  partyError.classList.remove("visible");
  tipError.textContent="";
  tipError.classList.remove("visible");
  updateResults();
}

billAmountInput.addEventListener("input", updateResults);
partySizeInput.addEventListener("input", updateResults);
customTipInput.addEventListener("input", handleCustomTipInput);
tipOptions.addEventListener("click", handleTipButtonClick);
splitToggle.addEventListener("click", toggleSplit);
modeToggle.addEventListener("click", toggleMode);
resetBtn.addEventListener("click", resetForm);

updateResults();

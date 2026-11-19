document.addEventListener("DOMContentLoaded", () => {

  const STORAGE_KEY = "studyRPG_v12";

  const defaultData = {
    username: null,
    class: null,
    level: 1,
    levelXP: 0,
    totalXP: 0,
    walletXP: 0,
    bossesDefeated: 0, 
    skillLevels: [1, 0, 0, 0], 
    equipment: {
      helmet: null, chest: null, legs: null, gloves: null,
      boots: null, weapon: null, secondaryWeapon: null, amulet: null
    },
    inventory: [],
    tasks: [],
    history: []
  };

  let data = JSON.parse(localStorage.getItem(STORAGE_KEY)) || structuredClone(defaultData);
  
  let username = data.username;
  let playerClass = data.class;
  let level = data.level || 1;
  let levelXP = data.levelXP || 0;
  let totalXP = data.totalXP || 0;
  let walletXP = data.walletXP || 0;
  let bossesDefeated = data.bossesDefeated || 0;
  let skillLevels = data.skillLevels || [1, 0, 0, 0];
  let equipment = data.equipment || structuredClone(defaultData.equipment);
  let inventory = data.inventory || [];
  let tasks = data.tasks || [];
  let history = data.history || [];

  /* ================= DOM ELEMENTS ================= */
  const modal = document.getElementById("startModal");
  const nameInput = document.getElementById("nameInput");
  const classSelect = document.getElementById("classSelect");
  const startBtn = document.getElementById("startBtn");
  const avatarBox = document.getElementById("avatarBox");
  const avatarBase = document.getElementById("avatarBase");
  const slotEls = {
    helmet: document.getElementById("slotHelmet"), chest: document.getElementById("slotChest"),
    legs: document.getElementById("slotLegs"), gloves: document.getElementById("slotGloves"),
    boots: document.getElementById("slotBoots"), weapon: document.getElementById("slotWeapon"),
    secondaryWeapon: document.getElementById("slotSecondary"), amulet: document.getElementById("slotAmulet")
  };
  const charName = document.getElementById("charName");
  const charClass = document.getElementById("charClass");
  const levelEl = document.getElementById("level");
  const levelBar = document.getElementById("levelBar");
  const xpBar = document.getElementById("xpBar");
  const xpText = document.getElementById("xpText");
  const statSTR = document.getElementById("statSTR"), statAGI = document.getElementById("statAGI");
  const statINT = document.getElementById("statINT"), statVIT = document.getElementById("statVIT");
  const statLUCK = document.getElementById("statLUCK");
  const taskSubject = document.getElementById("taskSubject"), taskType = document.getElementById("taskType");
  const taskMinutes = document.getElementById("taskMinutes"), addTaskBtn = document.getElementById("addTaskBtn");
  const taskList = document.getElementById("taskList"), freeMinutes = document.getElementById("freeMinutes");
  const freeStudyBtn = document.getElementById("freeStudyBtn"), shopList = document.getElementById("shopList");
  const rewardList = document.getElementById("rewardList"), historyList = document.getElementById("historyList");
  const levelUpOverlay = document.getElementById("levelUpOverlay"), overlayLevel = document.getElementById("overlayLevel");
  const rewardOverlay = document.getElementById("rewardOverlay"), rewardTitle = document.getElementById("rewardTitle");
  const rewardDesc = document.getElementById("rewardDesc"), resetModal = document.getElementById("resetModal");
  const resetCharBtn = document.getElementById("resetCharBtn"), confirmResetBtn = document.getElementById("confirmResetBtn");
  const cancelResetBtn = document.getElementById("cancelResetBtn"), saveLoadModal = document.getElementById("saveLoadModal");
  const saveLoadBtn = document.getElementById("saveLoadBtn"), exportSaveBtn = document.getElementById("exportSaveBtn");
  const importSaveBtn = document.getElementById("importSaveBtn"), closeSaveLoadBtn = document.getElementById("closeSaveLoadBtn");
  const saveDataArea = document.getElementById("saveDataArea"), inventoryModal = document.getElementById("inventoryModal");
  const inventoryGrid = document.getElementById("inventoryGrid"), closeInventoryBtn = document.getElementById("closeInventoryBtn");
  const openInventoryBtn = document.getElementById("openInventoryBtn"), compareTooltip = document.getElementById("compareTooltip");

  /* ---------- BOSS DOM ELEMENTS ---------- */
  const bossModal = document.getElementById("bossModal"), bossTitle = document.getElementById("bossTitle");
  const bossImg = document.getElementById("bossImg"), bossStory = document.getElementById("bossStory");
  const bossHPText = document.getElementById("bossHPText"), bossHPBar = document.getElementById("bossHPBar");
  const playerHPText = document.getElementById("playerHPText"), playerHPBar = document.getElementById("playerHPBar");
  const attackBtn = document.getElementById("attackBtn"), defendBtn = document.getElementById("defendBtn");

  let bossAvailableBtn = document.getElementById("bossAvailableBtn");
  if (!bossAvailableBtn) {
    bossAvailableBtn = document.createElement("button");
    bossAvailableBtn.id = "bossAvailableBtn";
    bossAvailableBtn.className = "story-btn hidden";
    bossAvailableBtn.style.background = "linear-gradient(135deg, #b71c1c, #7f0000)";
    bossAvailableBtn.style.boxShadow = "0 0 15px rgba(255, 0, 0, 0.8)";
    bossAvailableBtn.style.border = "2px solid #ff5252";
    document.body.appendChild(bossAvailableBtn);
    bossAvailableBtn.addEventListener("click", startAvailableBoss);
  }

  /* ================= BASE STATS ================= */
  const classStats = {
    Paladin: { STR: 8, AGI: 4, INT: 4, VIT: 9, LUCK: 3 }, Ranger: { STR: 6, AGI: 9, INT: 4, VIT: 5, LUCK: 4 },
    Rogue: { STR: 5, AGI: 10, INT: 4, VIT: 4, LUCK: 5 }, Wizard: { STR: 2, AGI: 4, INT: 11, VIT: 4, LUCK: 4 },
    Bard: { STR: 4, AGI: 7, INT: 7, VIT: 4, LUCK: 6 }, Barbarian: { STR: 11, AGI: 4, INT: 2, VIT: 10, LUCK: 3 },
    Witcher: { STR: 8, AGI: 7, INT: 5, VIT: 6, LUCK: 4 }, Cowboy: { STR: 6, AGI: 8, INT: 4, VIT: 5, LUCK: 6 },
    Hitman: { STR: 7, AGI: 9, INT: 4, VIT: 5, LUCK: 5 }
  };

  const classSkills = {
    Paladin: [
      { name: "Kutsal Işık", icon: "✨", desc: "Küçük hasar ve can yenileme.", type: "heal", cd: 3 },
      { name: "Kalkan Darbesi", icon: "🛡️", desc: "Hasar verir ve düşmanı sersemletir.", type: "stun", cd: 4 },
      { name: "İlahi Koruma", icon: "🌟", desc: "Gelen saldırıyı tamamen bloklayan mutlak kalkan.", type: "shield", cd: 5 },
      { name: "İnfaz", icon: "⚔️", desc: "Yüksek kutsal hasar vurur.", type: "dmg", cd: 3 }
    ],
    Ranger: [
      { name: "Keskin Ok", icon: "🏹", desc: "Zırh delerek yüksek hasar vurur.", type: "dmg", cd: 2 },
      { name: "Sarmaşık Oku", icon: "🌿", desc: "Düşmanı yere sabitler (Sersemletir).", type: "stun", cd: 4 },
      { name: "Doğanın Nefesi", icon: "🍃", desc: "Can yeniler.", type: "heal", cd: 4 },
      { name: "Çevik Kaçış", icon: "💨", desc: "Sonraki saldırıdan tamamen kaçınır (Bloklar).", type: "shield", cd: 5 }
    ],
    Rogue: [
      { name: "Gölge Suikasti", icon: "🗡️", desc: "Kritik ve çok yüksek hasar bırakır.", type: "dmg", cd: 3 },
      { name: "Kör Edici Toz", icon: "💨", desc: "Düşmanı kör edip sersemletir.", type: "stun", cd: 4 },
      { name: "Kanlı Bıçak", icon: "🩸", desc: "Hasar verir ve can çalar.", type: "heal", cd: 4 },
      { name: "Sis Perdesi", icon: "🌫️", desc: "Saldırıları boşa çıkartır (Mutlak Kalkan).", type: "shield", cd: 5 }
    ],
    Wizard: [
      { name: "Meteor", icon: "☄️", desc: "Yıkıcı büyü hasarı vurur.", type: "dmg", cd: 3 },
      { name: "Buzul Kafes", icon: "❄️", desc: "Düşmanı dondurur (Sersemletir).", type: "stun", cd: 4 },
      { name: "Yaşam Kaynağı", icon: "❤️", desc: "Canını yüksek miktarda yeniler.", type: "heal", cd: 4 },
      { name: "Mana Kalkanı", icon: "🔮", desc: "Saldırıyı büyüyle durdurur (Bloklar).", type: "shield", cd: 5 }
    ],
    Bard: [
      { name: "Ses Patlaması", icon: "🎸", desc: "Yüksek ses dalgasıyla hasar vurur.", type: "dmg", cd: 3 },
      { name: "Uyku Ninnisi", icon: "🎵", desc: "Düşmanı uyutur (Sersemletir).", type: "stun", cd: 4 },
      { name: "Şifa Melodisi", icon: "🎶", desc: "Ruhunu dinlendirip can yeniler.", type: "heal", cd: 3 },
      { name: "Ahenk Kalkanı", icon: "🎼", desc: "Ritmik kalkanla hasarı tamamen bloklar.", type: "shield", cd: 5 }
    ],
    Barbarian: [
      { name: "Vahşi Parçalama", icon: "🪓", desc: "Öfkeli ve yüksek hasarlı vuruş.", type: "dmg", cd: 2 },
      { name: "Deprem Vuruşu", icon: "🌋", desc: "Yeri sarsıp düşmanı sersemletir.", type: "stun", cd: 4 },
      { name: "Kan Susuzluğu", icon: "🥩", desc: "Hasar verir ve can çalar.", type: "heal", cd: 5 },
      { name: "Kaya Derisi", icon: "🪨", desc: "Deriyi sertleştirip saldırıyı bloklar.", type: "shield", cd: 5 }
    ],
    Witcher: [
      { name: "Igni", icon: "🔥", desc: "Ateş dalgasıyla yüksek hasar verir.", type: "dmg", cd: 3 },
      { name: "Axii", icon: "👁️", desc: "Düşman zihnini kontrol edip sersemletir.", type: "stun", cd: 4 },
      { name: "Kırlangıç", icon: "🧪", desc: "İksir içip hızla can yeniler.", type: "heal", cd: 4 },
      { name: "Quen", icon: "🛡️", desc: "Mutlak koruma sağlayan kalkan açar.", type: "shield", cd: 5 }
    ],
    Cowboy: [
      { name: "Ölümcül Atış", icon: "🎯", desc: "Tam isabetle çok yüksek hasar.", type: "dmg", cd: 3 },
      { name: "Kement", icon: "🪢", desc: "Düşmanı bağlayıp sersemletir.", type: "stun", cd: 4 },
      { name: "Kamp Ateşi", icon: "⛺", desc: "Biraz dinlenip can yeniler.", type: "heal", cd: 4 },
      { name: "Siper Al", icon: "🏜️", desc: "Mermilerden veya darbelerden kaçınır (Blok).", type: "shield", cd: 5 }
    ],
    Hitman: [
      { name: "Suikast Protokolü", icon: "☠️", desc: "Kusursuz ve kesin kritik hasar vurur.", type: "dmg", cd: 3 },
      { name: "Şok Bombası", icon: "⚡", desc: "Görüşü kapatıp sersemletir.", type: "stun", cd: 4 },
      { name: "İlk Yardım", icon: "🩹", desc: "Taktiksel olarak can yeniler.", type: "heal", cd: 4 },
      { name: "Çelik Yelek", icon: "🛡️", desc: "Saldırıyı tamamen absorbe eder.", type: "shield", cd: 5 }
    ]
  };

  const rarities = [
    { name: "Common", mult: 1.0, glow: "glow-common" }, { name: "Uncommon", mult: 1.25, glow: "glow-uncommon" },
    { name: "Rare", mult: 1.6, glow: "glow-rare" }, { name: "Epic", mult: 2.1, glow: "glow-epic" }, { name: "Legendary", mult: 2.8, glow: "glow-legendary" }
  ];

  function rollRarityForTier(tier) {
    const r = Math.random();
    if (tier === 1) return r < 0.7 ? rarities[0] : rarities[1];
    if (tier === 2) { if (r < 0.45) return rarities[0]; if (r < 0.8) return rarities[1]; return rarities[2]; }
    if (tier === 3) { if (r < 0.25) return rarities[1]; if (r < 0.7) return rarities[2]; return rarities[3]; }
    if (tier === 4) return r < 0.65 ? rarities[2] : rarities[3];
    return r < 0.7 ? rarities[3] : rarities[4];
  }

  function tierCost(base, tier) { return Math.floor(base * Math.pow(1.7, tier - 1)); }

  function makeGear(name, slot, baseCost, statBias) {
    return Array.from({ length: 5 }, (_, i) => {
      const tier = i + 1; const rarity = rollRarityForTier(tier);
      const power = Math.floor((tier * 10 + Math.random() * 6) * rarity.mult);
      const stats = {
        STR: Math.floor((statBias.STR || 0) * tier * rarity.mult), AGI: Math.floor((statBias.AGI || 0) * tier * rarity.mult),
        INT: Math.floor((statBias.INT || 0) * tier * rarity.mult), VIT: Math.floor((statBias.VIT || 0) * tier * rarity.mult),
        LUCK: Math.floor((statBias.LUCK || 0) * tier * rarity.mult)
      };
      return { id: crypto.randomUUID(), name: `${name} +${tier}`, slot, tier, rarity: rarity.name, rarityGlow: rarity.glow, cost: tierCost(baseCost, tier), power, stats, img: `images/${slot}/${name.toLowerCase().replace(/\s/g, "_")}_${tier}.png` };
    });
  }

  const classes = {
    Paladin: { base: "images/base/paladin.png", gear: { helmet: makeGear("Crusader Helm", "helmet", 120, { VIT: 1.5, STR: 0.5 }), chest: makeGear("Templar Plate", "chest", 180, { VIT: 2, STR: 1 }), legs: makeGear("Steel Greaves", "legs", 140, { VIT: 1.5 }), gloves: makeGear("Knight Gauntlets", "gloves", 90, { STR: 1 }), boots: makeGear("Holy Boots", "boots", 100, { VIT: 1 }), weapon: makeGear("Blessed Sword", "weapon", 220, { STR: 2 }), secondaryWeapon: makeGear("Shield", "secondaryWeapon", 160, { VIT: 2 }), amulet: makeGear("Light Amulet", "amulet", 160, { LUCK: 1, INT: 1 }) } },
    Ranger: { base: "images/base/ranger.png", gear: { helmet: makeGear("Hunter Hood", "helmet", 110, { AGI: 1 }), chest: makeGear("Leather Vest", "chest", 170, { AGI: 1.5 }), legs: makeGear("Tracker Pants", "legs", 130, { AGI: 1.5 }), gloves: makeGear("Grip Gloves", "gloves", 80, { AGI: 1 }), boots: makeGear("Trail Boots", "boots", 100, { AGI: 1 }), weapon: makeGear("Longbow", "weapon", 220, { AGI: 2 }), secondaryWeapon: makeGear("Short Sword", "secondaryWeapon", 160, { AGI: 1, STR: 1 }), amulet: makeGear("Nature Charm", "amulet", 150, { LUCK: 1, AGI: 1 }) } },
    Rogue: { base: "images/base/rogue.png", gear: { helmet: makeGear("Shadow Hood", "helmet", 110, { AGI: 1 }), chest: makeGear("Silent Armor", "chest", 170, { AGI: 1.5 }), legs: makeGear("Night Pants", "legs", 130, { AGI: 1.5 }), gloves: makeGear("Swift Gloves", "gloves", 80, { AGI: 1 }), boots: makeGear("Soft Boots", "boots", 100, { AGI: 1 }), weapon: makeGear("Twin Daggers", "weapon", 220, { AGI: 2 }), secondaryWeapon: makeGear("Throwing Knives", "secondaryWeapon", 150, { AGI: 1 }), amulet: makeGear("Poison Charm", "amulet", 150, { LUCK: 1, AGI: 1 }) } },
    Wizard: { base: "images/base/wizard.png", gear: { helmet: makeGear("Arcane Hood", "helmet", 110, { INT: 1 }), chest: makeGear("Mage Robe", "chest", 170, { INT: 2 }), legs: makeGear("Cloth Pants", "legs", 130, { INT: 1 }), gloves: makeGear("Rune Gloves", "gloves", 80, { INT: 1 }), boots: makeGear("Mystic Boots", "boots", 100, { INT: 1 }), weapon: makeGear("Wizard Staff", "weapon", 230, { INT: 2 }), secondaryWeapon: makeGear("Spell Tome", "secondaryWeapon", 170, { INT: 2 }), amulet: makeGear("Mana Crystal", "amulet", 160, { INT: 1, LUCK: 1 }) } },
    Bard: { base: "images/base/bard.png", gear: { helmet: makeGear("Performer Hat", "helmet", 100, { LUCK: 1 }), chest: makeGear("Silk Vest", "chest", 160, { AGI: 1, INT: 1 }), legs: makeGear("Stage Pants", "legs", 120, { AGI: 1 }), gloves: makeGear("Song Gloves", "gloves", 80, { INT: 1 }), boots: makeGear("Dance Boots", "boots", 90, { AGI: 1 }), weapon: makeGear("Enchanted Lute", "weapon", 210, { INT: 2 }), secondaryWeapon: makeGear("Flute", "secondaryWeapon", 150, { INT: 1 }), amulet: makeGear("Charm Pendant", "amulet", 150, { LUCK: 2 }) } },
    Barbarian: { base: "images/base/barbarian.png", gear: { helmet: makeGear("War Helm", "helmet", 120, { STR: 1 }), chest: makeGear("Bone Armor", "chest", 190, { STR: 2, VIT: 1 }), legs: makeGear("Fur Pants", "legs", 150, { STR: 1 }), gloves: makeGear("Brute Gloves", "gloves", 90, { STR: 1 }), boots: makeGear("Savage Boots", "boots", 110, { STR: 1 }), weapon: makeGear("Great Axe", "weapon", 240, { STR: 3 }), secondaryWeapon: makeGear("Hand Axe", "secondaryWeapon", 170, { STR: 2 }), amulet: makeGear("Rage Totem", "amulet", 170, { STR: 1, LUCK: 1 }) } },
    Witcher: { base: "images/base/witcher.png", gear: { helmet: makeGear("Hunter Helm", "helmet", 120, { AGI: 1, VIT: 1 }), chest: makeGear("Witcher Armor", "chest", 190, { VIT: 2 }), legs: makeGear("Chain Pants", "legs", 150, { VIT: 1 }), gloves: makeGear("Witcher Gloves", "gloves", 90, { INT: 1 }), boots: makeGear("Path Boots", "boots", 110, { AGI: 1 }), weapon: makeGear("Silver Sword", "weapon", 250, { STR: 2, AGI: 1 }), secondaryWeapon: makeGear("Potions", "secondaryWeapon", 220, { STR: 2 }), amulet: makeGear("Monster Medallion", "amulet", 180, { LUCK: 1, INT: 1 }) } },
    Cowboy: { base: "images/base/cowboy.png", gear: { helmet: makeGear("Ranch Hat", "helmet", 100, { LUCK: 1 }), chest: makeGear("Leather Vest", "chest", 160, { AGI: 1 }), legs: makeGear("Denim Pants", "legs", 120, { AGI: 1 }), gloves: makeGear("Gun Gloves", "gloves", 80, { AGI: 1 }), boots: makeGear("Rider Boots", "boots", 100, { AGI: 1 }), weapon: makeGear("Revolver", "weapon", 230, { AGI: 2 }), secondaryWeapon: makeGear("Knife", "secondaryWeapon", 150, { AGI: 1 }), amulet: makeGear("Lucky Coin", "amulet", 150, { LUCK: 2 }) } },
    Hitman: { base: "images/base/hitman.png", gear: { helmet: makeGear("Tactical Mask", "helmet", 130, { AGI: 1 }), chest: makeGear("Combat Suit", "chest", 190, { AGI: 2 }), legs: makeGear("Stealth Pants", "legs", 150, { AGI: 1 }), gloves: makeGear("Grip Gloves", "gloves", 90, { AGI: 1 }), boots: makeGear("Silent Boots", "boots", 110, { AGI: 1 }), weapon: makeGear("Silenced Pistol", "weapon", 250, { AGI: 2 }), secondaryWeapon: makeGear("Backup Pistol", "secondaryWeapon", 200, { AGI: 2 }), amulet: makeGear("Death Token", "amulet", 180, { LUCK: 1, STR: 1 }) } }
  };

  const rewards = [
    { name: "☕ Kahve Molası", cost: 60, desc: "20 dakika mola" },
    { name: "🍫 Tatlı Almak", cost: 400, desc: "Tatlı keyfi" },
    { name: "📱 1 Saat Sosyal Medya", cost: 300, desc: "Telefon zamanı" },
    { name: "🎮 1 Saat Oyun", cost: 500, desc: "Oyun molası" },
    { name: "🏎️ Go Karting", cost: 12600, desc: "Adrenalin patlaması" }
  ];

  function xpForNextLevel(lvl) { return 100 + (lvl - 1) * 50; }

  function save() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      username, class: playerClass, level, levelXP, totalXP, walletXP, bossesDefeated, equipment, inventory, tasks, history, skillLevels
    }));
  }

  function logHistory(text) {
    const time = new Date().toLocaleTimeString();
    history.unshift(`[${time}] ${text}`);
    history = history.slice(0, 80);
    save();
    renderHistory();
  }

  function updateAvatar() {
    if (!playerClass) return;
    avatarBase.src = classes[playerClass].base;
    Object.keys(slotEls).forEach(slot => {
      const el = slotEls[slot];
      el.innerHTML = "";
      if (equipment[slot]) {
        const img = document.createElement("img");
        img.src = equipment[slot].img;
        el.appendChild(img);
      } else { el.textContent = slot === "secondaryWeapon" ? "Secondary" : slot.charAt(0).toUpperCase() + slot.slice(1); }
    });

    const rarityOrder = ["Common", "Uncommon", "Rare", "Epic", "Legendary", "Mystic"];
    let highest = "Common";
    Object.values(equipment).forEach(item => {
      if (!item) return;
      if (rarityOrder.indexOf(item.rarity) > rarityOrder.indexOf(highest)) { highest = item.rarity; }
    });
    avatarBox.className = "avatar-box layered-avatar";
    if (highest === "Mystic") { avatarBox.style.boxShadow = "0 0 25px rgba(220, 20, 60, 0.95), inset 0 0 18px rgba(0, 0, 0, 0.8)"; } 
    else { avatarBox.style.boxShadow = ""; const glowClass = rarities.find(r => r.name === highest)?.glow; if (glowClass) avatarBox.classList.add(glowClass); }
  }

  function getTotalStats() {
    const base = structuredClone(classStats[playerClass] || { STR: 0, AGI: 0, INT: 0, VIT: 0, LUCK: 0 });
    Object.values(equipment).forEach(item => {
      if (!item) return;
      Object.keys(base).forEach(stat => { base[stat] += item.stats?.[stat] || 0; });
    });
    return base;
  }

  function renderStats() {
    if (!playerClass) return;
    const stats = getTotalStats();
    statSTR.textContent = stats.STR; statAGI.textContent = stats.AGI; statINT.textContent = stats.INT;
    statVIT.textContent = stats.VIT; statLUCK.textContent = stats.LUCK;
  }

  function playLevelUpAnimation() {
    overlayLevel.textContent = level;
    levelUpOverlay.classList.remove("hidden");
    levelBar.classList.add("level-flash");
    setTimeout(() => { levelUpOverlay.classList.add("hidden"); levelBar.classList.remove("level-flash"); }, 1500);
  }

  function showRewardPopup(title, desc) {
    rewardTitle.textContent = title;
    rewardDesc.textContent = desc;
    rewardOverlay.classList.remove("hidden");
    setTimeout(() => { rewardOverlay.classList.add("hidden"); }, 1500);
  }

  function updateUI() {
    charName.textContent = username || "";
    charClass.textContent = playerClass || "";
    levelEl.textContent = level;

    const needed = xpForNextLevel(level);
    levelBar.style.width = `${(levelXP / needed) * 100}%`;
    xpBar.style.width = `${Math.min((levelXP / needed) * 100, 100)}%`;
    xpText.textContent = Math.floor(walletXP);

    document.getElementById("eqHelmet").textContent = equipment.helmet?.name || "None";
    document.getElementById("eqChest").textContent = equipment.chest?.name || "None";
    document.getElementById("eqLegs").textContent = equipment.legs?.name || "None";
    document.getElementById("eqGloves").textContent = equipment.gloves?.name || "None";
    document.getElementById("eqBoots").textContent = equipment.boots?.name || "None";
    document.getElementById("eqWeapon").textContent = equipment.weapon?.name || "None";
    document.getElementById("eqSecondary").textContent = equipment.secondaryWeapon?.name || "None";
    document.getElementById("eqAmulet").textContent = equipment.amulet?.name || "None";

    renderStats(); renderTasks(); renderSkillTree(); renderShop(); renderRewards(); renderHistory(); updateAvatar(); checkBossAvailability();
  }

  function renderSkillTree() {
    const container = document.getElementById("skillTreeList");
    if (!container || !playerClass) return;
    container.innerHTML = "";
    const skills = classSkills[playerClass];

    skills.forEach((skill, idx) => {
      const level = skillLevels[idx];
      const cost = 100 * (level + 1) * (level + 1);
      
      const card = document.createElement("div");
      card.className = "task-card";
      card.style.flexDirection = "column";
      card.style.alignItems = "flex-start";

      let btnText = level === 0 ? `Kilidi Aç (${cost} XP)` : `Geliştir (${cost} XP)`;
      let levelText = level === 0 ? `<span style="color:#a00">Kilitli</span>` : `<span style="color:#0a0">Seviye ${level}</span>`;

      card.innerHTML = `
        <div style="display:flex; justify-content:space-between; width:100%;">
          <div><strong>${skill.icon} ${skill.name}</strong> <small>(${levelText})</small></div>
          <button class="skill-upgrade-btn" data-idx="${idx}" style="font-size:10px; padding:4px 8px;">${btnText}</button>
        </div>
        <div style="font-size:11px; margin-top:6px;">${skill.desc} <br><small style="opacity:0.7">Bekleme Süresi: ${skill.cd} Tur</small></div>
      `;

      container.appendChild(card);
    });

    document.querySelectorAll(".skill-upgrade-btn").forEach(btn => {
      btn.addEventListener("click", (e) => {
        const idx = e.target.getAttribute("data-idx");
        const level = skillLevels[idx];
        const cost = 100 * (level + 1) * (level + 1);
        if (walletXP >= cost) {
          spendXP(cost, `${skills[idx].name} geliştirildi!`, `Yetenek Ağacı`, `${skills[idx].name} ${level === 0 ? 'açıldı!' : 'Seviye ' + (level + 1) + ' oldu!'}`);
          skillLevels[idx]++;
          save();
          updateUI();
        } else {
          showRewardPopup("XP Yetersiz", "Bu yeteneği açmak veya geliştirmek için yeterli XP yok.");
        }
      });
    });
  }

  // BUG DÜZELTME: Boss butonu artık her zaman değil, yalnızca gerekli seviyeye gelindiğinde görünür
  function checkBossAvailability() {
    if (!playerClass) return;
    const nextBossLevel = (bossesDefeated + 1) * 10;
    if (level >= nextBossLevel) {
      bossAvailableBtn.textContent = `🐉 Boss Savaşına Gir (Lv ${nextBossLevel})`;
      bossAvailableBtn.classList.remove("hidden");
    } else { 
      bossAvailableBtn.classList.add("hidden"); 
    }
  }

  function gainXP(amount, reason) {
    totalXP += amount; walletXP += amount; levelXP += amount;
    logHistory(`+${amount} XP → ${reason}`);
    let leveled = false;
    while (levelXP >= xpForNextLevel(level)) { levelXP -= xpForNextLevel(level); level++; leveled = true; }
    if (leveled) playLevelUpAnimation();
    save(); updateUI();
  }

  function spendXP(amount, reason, popupTitle, popupDesc) {
    walletXP -= amount; logHistory(`-${amount} XP → ${reason}`);
    save(); updateUI(); showRewardPopup(popupTitle, popupDesc);
  }

  function renderTasks() {
    taskList.innerHTML = "";
    tasks.forEach((task, i) => {
      const card = document.createElement("div");
      card.className = "task-card";
      card.innerHTML = `
        <div class="task-left">
          <div class="task-title ${task.done ? 'task-done' : ''}">${task.subject}</div>
          <div class="task-meta">${task.type} • ${task.minutes} dk</div>
        </div>
        <div class="task-right">
          <input type="checkbox" class="task-check" ${task.done ? 'checked disabled' : ''}>
        </div>
      `;

      card.querySelector(".task-check").addEventListener("change", () => {
        if (!task.done) { task.done = true; gainXP(task.minutes, `Görev: ${task.subject}`); save(); renderTasks(); }
      });

      if (task.done) {
        const delBtn = document.createElement("button");
        delBtn.className = "task-del"; delBtn.textContent = "🗑️";
        delBtn.addEventListener("click", () => { tasks.splice(i, 1); save(); renderTasks(); });
        card.querySelector(".task-right").appendChild(delBtn);
      }
      taskList.appendChild(card);
    });
  }

  addTaskBtn.addEventListener("click", () => {
    const subject = taskSubject.value.trim(), type = taskType.value, minutes = Number(taskMinutes.value);
    if (!subject || minutes <= 0) return;
    tasks.push({ subject, type, minutes, done: false });
    taskSubject.value = ""; taskMinutes.value = ""; save(); renderTasks();
  });

  freeStudyBtn.addEventListener("click", () => {
    const minutes = Number(freeMinutes.value);
    if (minutes <= 0) return; gainXP(minutes, `Serbest Çalışma (${minutes} dk)`); freeMinutes.value = "";
  });

  let inventoryTargetSlot = null;
  function openInventory(slot = null) { inventoryTargetSlot = slot; inventoryModal.classList.remove("hidden"); renderInventory(); }
  function closeInventory() { inventoryTargetSlot = null; inventoryModal.classList.add("hidden"); }
  closeInventoryBtn.addEventListener("click", closeInventory);
  openInventoryBtn.addEventListener("click", () => openInventory(null));

  function renderInventory() {
    inventoryGrid.innerHTML = "";
    if (inventory.length === 0) { inventoryGrid.innerHTML = `<div style="grid-column:1/-1;font-size:12px;opacity:.7;">Inventory boş</div>`; return; }
    inventory.forEach((item) => {
      const card = document.createElement("div"); card.className = "inventory-item";
      card.innerHTML = `<div class="rarity-tag rarity-${item.rarity.toLowerCase()}" ${item.rarity === 'Mystic' ? 'style="background:#d32f2f;box-shadow:0 0 6px rgba(211,47,47,0.8);"' : ''}>${item.rarity}</div>
        <strong>${item.name}</strong><br><small>${item.slot}</small><br>
        STR +${item.stats.STR||0} | AGI +${item.stats.AGI||0}<br>INT +${item.stats.INT||0} | VIT +${item.stats.VIT||0}<br>LUCK +${item.stats.LUCK||0}`;
      if (inventoryTargetSlot && item.slot !== inventoryTargetSlot) card.classList.add("disabled");
      card.addEventListener("click", () => { if (inventoryTargetSlot && item.slot !== inventoryTargetSlot) return; equipItem(item); closeInventory(); });
      inventoryGrid.appendChild(card);
    });
  }

  function equipItem(item) {
    const slot = item.slot; if (equipment[slot]) inventory.push(equipment[slot]);
    inventory = inventory.filter(i => i.id !== item.id); equipment[slot] = item;
    logHistory(`⚔️ Equip edildi: ${item.name}`); save(); updateUI();
  }

  function unequipItem(slot) {
    if (!equipment[slot]) return; inventory.push(equipment[slot]);
    logHistory(`🎒 Çıkarıldı: ${equipment[slot].name}`); equipment[slot] = null; save(); updateUI();
  }

  Object.keys(slotEls).forEach(slot => { slotEls[slot].addEventListener("click", () => { if (equipment[slot]) { if (confirm(`${equipment[slot].name} çıkarılsın mı?`)) unequipItem(slot); } else { openInventory(slot); } }); });

  let currentShopSlot = "helmet";
  function renderShop() {
    shopList.innerHTML = ""; if (!playerClass) return;
    classes[playerClass].gear[currentShopSlot].forEach(item => {
      const card = document.createElement("div"); card.className = "shop-item";
      if (walletXP < item.cost) card.classList.add("disabled");
      card.innerHTML = `<div class="rarity-tag rarity-${item.rarity.toLowerCase()}">${item.rarity}</div>
        <div class="shop-header">${item.name} <span>${item.cost} XP</span></div>
        <div class="shop-desc">Tier ${item.tier} • Güç ${item.power}<br>STR +${item.stats.STR||0} | AGI +${item.stats.AGI||0} | INT +${item.stats.INT||0}<br>VIT +${item.stats.VIT||0} | LUCK +${item.stats.LUCK||0}</div>`;
      card.addEventListener("mouseenter", (e) => showCompare(item, e));
      card.addEventListener("mousemove", (e) => moveCompare(e)); card.addEventListener("mouseleave", hideCompare);
      card.addEventListener("click", () => { if (walletXP < item.cost) return; inventory.push(item); spendXP(item.cost, `Item alındı: ${item.name}`, `🎒 ${item.name}`, `${item.rarity} eşya envantere eklendi!`); });
      shopList.appendChild(card);
    });
  }

  function statDiff(a = 0, b = 0) { const diff = a - b; if (diff > 0) return `<span class="compare-pos">+${diff}</span>`; if (diff < 0) return `<span class="compare-neg">${diff}</span>`; return `<span>0</span>`; }

  function showCompare(item, e) {
    const eq = equipment[item.slot]; let html = `<div class="compare-title">${item.name}</div>`;
    if (!eq) html += `<div style="text-align:center;font-size:10px;">Bu slot boş</div>`;
    else html += `<div style="font-weight:bold;margin-bottom:4px;">Karşılaştırma (${eq.name})</div>
        <div class="compare-row">STR ${statDiff(item.stats.STR||0, eq.stats.STR||0)}</div><div class="compare-row">AGI ${statDiff(item.stats.AGI||0, eq.stats.AGI||0)}</div>
        <div class="compare-row">INT ${statDiff(item.stats.INT||0, eq.stats.INT||0)}</div><div class="compare-row">VIT ${statDiff(item.stats.VIT||0, eq.stats.VIT||0)}</div><div class="compare-row">LUCK ${statDiff(item.stats.LUCK||0, eq.stats.LUCK||0)}</div>`;
    compareTooltip.innerHTML = html; compareTooltip.classList.remove("hidden"); moveCompare(e);
  }
  function moveCompare(e) { compareTooltip.style.left = e.clientX + 16 + "px"; compareTooltip.style.top = e.clientY + 16 + "px"; }
  function hideCompare() { compareTooltip.classList.add("hidden"); }

  document.querySelectorAll(".shop-tab").forEach(tab => {
    tab.addEventListener("click", () => { document.querySelectorAll(".shop-tab").forEach(t => t.classList.remove("active")); tab.classList.add("active"); currentShopSlot = tab.dataset.slot; renderShop(); });
  });

  function renderRewards() {
    rewardList.innerHTML = "";
    rewards.forEach(r => {
      const card = document.createElement("div"); card.className = "reward-item";
      card.innerHTML = `<strong>${r.name}</strong><br><small>${r.desc}</small><br><span>${r.cost} XP</span>`;
      if (walletXP < r.cost) card.classList.add("disabled");
      card.addEventListener("click", () => { if (walletXP < r.cost) return; spendXP(r.cost, `Ödül alındı: ${r.name}`, r.name, r.desc); });
      rewardList.appendChild(card);
    });
  }

  function renderHistory() {
    historyList.innerHTML = ""; history.forEach(h => { const div = document.createElement("div"); div.className = "history-item"; div.textContent = h; historyList.appendChild(div); });
  }

  resetCharBtn.addEventListener("click", () => resetModal.classList.remove("hidden"));
  cancelResetBtn.addEventListener("click", () => resetModal.classList.add("hidden"));
  confirmResetBtn.addEventListener("click", () => { localStorage.removeItem(STORAGE_KEY); location.reload(); });

  saveLoadBtn.addEventListener("click", () => {
    saveLoadModal.classList.remove("hidden");
    saveDataArea.value = JSON.stringify({ username, class: playerClass, level, levelXP, totalXP, walletXP, bossesDefeated, equipment, inventory, tasks, history, skillLevels });
  });
  closeSaveLoadBtn.addEventListener("click", () => saveLoadModal.classList.add("hidden"));
  exportSaveBtn.addEventListener("click", () => { saveDataArea.value = JSON.stringify({ username, class: playerClass, level, levelXP, totalXP, walletXP, bossesDefeated, equipment, inventory, tasks, history, skillLevels }); });
  importSaveBtn.addEventListener("click", () => { try { const imported = JSON.parse(saveDataArea.value); localStorage.setItem(STORAGE_KEY, JSON.stringify(imported)); location.reload(); } catch { alert("Geçersiz save kodu"); } });

  startBtn.addEventListener("click", () => {
    const name = nameInput.value.trim(), cls = classSelect.value;
    if (!name || !cls) return alert("İsim ve sınıf seç!");
    username = name; playerClass = cls; skillLevels = [1,0,0,0]; save(); modal.classList.add("hidden"); updateUI();
  });

  if (!username || !playerClass) modal.classList.remove("hidden"); else { modal.classList.add("hidden"); updateUI(); }

  /* ================= 🐉 BOSS & DENGELENMİŞ GÜÇ SİSTEMİ ================= */
  const storyBosses = {
    Paladin: [{ name: "Fallen Seraph", img: "images/boss/paladin1.png", hp: 220, atk: 18, story: "Kutsal düzenin düşmüş meleği kutsal toprağı kirletiyor." }, { name: "Divine Judge", img: "images/boss/paladin2.png", hp: 450, atk: 32, story: "Tanrısal yargıç kaderini tartmaya geliyor." }],
    Ranger: [{ name: "Forest Colossus", img: "images/boss/ranger1.png", hp: 210, atk: 19, story: "Kadim orman muhafızı avcıları tehdit ediyor." }, { name: "Wind Tyrant", img: "images/boss/ranger2.png", hp: 430, atk: 33, story: "Rüzgarların efendisi gökleri yırtıyor." }],
    Rogue: [{ name: "Nameless Shadow", img: "images/boss/rogue1.png", hp: 200, atk: 21, story: "Işığın bile dokunamadığı karanlık seni bekliyor." }, { name: "Eclipse Assassin", img: "images/boss/rogue2.png", hp: 410, atk: 35, story: "Zamanın içinden gelen suikastçi." }],
    Wizard: [{ name: "Void Singularity", img: "images/boss/wizard1.png", hp: 190, atk: 24, story: "Gerçekliğin özü çöküyor." }, { name: "Arcane Devourer", img: "images/boss/wizard2.png", hp: 390, atk: 38, story: "Büyüyü yiyen varlık akademiyi tehdit ediyor." }],
    Bard: [{ name: "Discord Maestro", img: "images/boss/bard1.png", hp: 215, atk: 20, story: "Notalar kaosa dönüştü." }, { name: "Opera Phantom", img: "images/boss/bard2.png", hp: 430, atk: 32, story: "Sahnenin arkasındaki hayalet." }],
    Barbarian: [{ name: "Blood Titan", img: "images/boss/barbarian1.png", hp: 260, atk: 22, story: "Kanla beslenen dev uyandı." }, { name: "Worldbreaker", img: "images/boss/barbarian2.png", hp: 520, atk: 36, story: "Dünyayı parçalayan varlık zincirlerini kırıyor." }],
    Witcher: [{ name: "Grave Sovereign", img: "images/boss/witcher1.png", hp: 220, atk: 23, story: "Ölüler mezarlarından yükseliyor." }, { name: "Lich Ascendant", img: "images/boss/witcher2.png", hp: 450, atk: 35, story: "Ölümsüzlüğe erişen varlık dünyayı çökertecek." }, { name: "ENNSE", img: "images/boss/witcher3.png", hp: 700, atk: 55, story: "Mistik Ense tüm heybetiyle karşında!" }],
    Cowboy: [{ name: "Iron Sheriff", img: "images/boss/cowboy1.png", hp: 220, atk: 22, story: "Çelikten kanun şehirde hüküm sürüyor." }, { name: "Dust Reaper", img: "images/boss/cowboy2.png", hp: 440, atk: 34, story: "Çölün ölüm meleği." }],
    Hitman: [{ name: "Silent Contractor", img: "images/boss/hitman1.png", hp: 210, atk: 24, story: "Kimliği bilinmeyen tetikçi seni izliyor." }, { name: "Black Protocol", img: "images/boss/hitman2.png", hp: 430, atk: 39, story: "Dünyayı sıfırlayacak protokol aktif." }]
  };

  let currentBoss = null, bossHP = 0, bossMaxHP = 0, playerHP = 0, playerMaxHP = 0;
  let bossState = "normal", playerFocus = 0;
  let activeShield = false; 
  let skillCooldowns = [0, 0, 0, 0]; 

  function setCombatMsg(text) { bossStory.innerHTML = text; }

  function updateCombatSkillsUI() {
    const grid = document.getElementById("combatSkillsGrid");
    grid.innerHTML = "";
    if (!playerClass) return;

    const skills = classSkills[playerClass];
    skills.forEach((skill, idx) => {
      const btn = document.createElement("button");
      const sLevel = skillLevels[idx];

      if (sLevel === 0) {
        btn.innerHTML = `🔒 Kilitli`;
        btn.disabled = true;
        btn.style.opacity = "0.5";
      } else if (skillCooldowns[idx] > 0) {
        btn.innerHTML = `⏳ Bekleme (${skillCooldowns[idx]})`;
        btn.disabled = true;
        btn.style.opacity = "0.5";
      } else {
        btn.innerHTML = `${skill.icon} ${skill.name} <br><small>Lv ${sLevel}</small>`;
        btn.disabled = false;
        btn.style.opacity = "1";
        btn.style.cursor = "pointer";
      }

      btn.addEventListener("click", () => useSkill(idx));
      grid.appendChild(btn);
    });
  }

  function startAvailableBoss() {
    const bossTier = bossesDefeated + 1; const bossIndex = bossTier - 1;
    let baseBoss = storyBosses[playerClass]?.[bossIndex];
    if (!baseBoss) baseBoss = { name: `Karanlık Lord V.${bossTier}`, img: "images/boss/witcher3.png", hp: 250 + bossTier * 150, atk: 20 + bossTier * 12, story: "Boyutların ötesinden gelen kadim bir yıkım elçisi." };

    currentBoss = structuredClone(baseBoss);
    currentBoss.hp = Math.floor(baseBoss.hp * 2.5 + (bossTier * 60));
    currentBoss.atk = Math.floor(baseBoss.atk * 1.3 * (1 + (bossTier - 1) * 0.35));

    bossHP = currentBoss.hp; bossMaxHP = currentBoss.hp;
    const stats = getTotalStats();
    playerMaxHP = 120 + stats.VIT * 10 + stats.STR * 2;
    playerHP = playerMaxHP;
    bossState = "normal"; playerFocus = 0;
    activeShield = false;
    skillCooldowns = [0, 0, 0, 0]; 

    bossTitle.textContent = `🐉 ${currentBoss.name} (Tier ${bossTier})`;
    bossImg.src = currentBoss.img;
    setCombatMsg(`<b>Hikaye:</b> ${currentBoss.story}<br><br>⚔️ <b>Savaş Başladı!</b> Itemsiz kazanmak çok zor, stratejini konuştur.`);
    
    updateBossUI();
    updateCombatSkillsUI();
    bossAvailableBtn.classList.add("hidden");
    bossModal.classList.remove("hidden");
  }

  function updateBossUI() {
    bossHPText.textContent = Math.max(Math.floor(bossHP), 0);
    bossHPBar.style.width = `${Math.max((bossHP / bossMaxHP) * 100, 0)}%`;
    playerHPText.textContent = Math.max(Math.floor(playerHP), 0);
    playerHPBar.style.width = `${Math.max((playerHP / playerMaxHP) * 100, 0)}%`;
  }

  attackBtn.addEventListener("click", () => {
    if (!currentBoss) return;
    const stats = getTotalStats();
    let pDmg = Math.floor(stats.STR * 1.2 + stats.AGI * 0.8 + stats.INT * 0.6 + 4 + Math.random() * 6);

    if (playerFocus > 0) { pDmg = Math.floor(pDmg * (1 + playerFocus * 0.6)); playerFocus = 0; }
    if (bossState === "stunned") pDmg = Math.floor(pDmg * 1.4);

    bossHP -= pDmg;
    checkBossDeath(`⚔️ Boss'a <b>${pDmg}</b> hasar verdin! `);
  });

  defendBtn.addEventListener("click", () => {
    if (!currentBoss) return;
    playerFocus += 1;
    processBossTurn(`🛡️ Savunma pozisyonu aldın! <i>(Sonraki saldırın güçlendi)</i> `, true);
  });

  function useSkill(idx) {
    if (!currentBoss || skillCooldowns[idx] > 0 || skillLevels[idx] === 0) return;

    const skill = classSkills[playerClass][idx];
    const sLevel = skillLevels[idx];
    const stats = getTotalStats();
    
    let basePower = (stats.STR * 1.5 + stats.AGI * 1.2 + stats.INT * 1.2 + 10) * (1 + sLevel * 0.3);
    let sDmg = 0;
    let log = `✨ <b>${skill.name}</b> (Lv ${sLevel}) kullandın! `;

    if (skill.type === "dmg") {
      sDmg = Math.floor(basePower * 1.4);
      log += `Düşmana <b>${sDmg}</b> ağır hasar verdin! `;
    } else if (skill.type === "stun") {
      sDmg = Math.floor(basePower * 0.6);
      bossState = "stunned";
      log += `Düşmana <b>${sDmg}</b> hasar verdin ve onu <b>SERSEMLETTİN!</b> `;
    } else if (skill.type === "heal") {
      sDmg = Math.floor(basePower * 0.3); 
      const healAmt = Math.floor(playerMaxHP * (0.15 + sLevel * 0.06));
      playerHP = Math.min(playerMaxHP, playerHP + healAmt);
      log += `Kendini <b>${healAmt} HP</b> iyileştirdin ve düşmana ${sDmg} vurdun! `;
    } else if (skill.type === "shield") {
      activeShield = true;
      playerFocus += 1; 
      log += `Mutlak bir kalkan açarak sonraki hasarı <b>TAMAMEN BLOKLAMAYA</b> hazırlandın! `;
    }

    bossHP -= sDmg;
    skillCooldowns[idx] = skill.cd;
    checkBossDeath(log);
  }

  function checkBossDeath(log) {
    if (bossHP <= 0) {
      bossHP = 0; updateBossUI();
      setCombatMsg(log + "<br><br>🎉 <b>BOSS YIKILDI!</b> Zafer senin!");
      setTimeout(() => winBossFight(), 1200);
    } else {
      processBossTurn(log, false);
    }
  }

  function processBossTurn(playerLog, isDefending) {
    let bossLog = "";

    if (bossState === "stunned") {
      bossLog = "💫 <b>Boss Sersemlemiş Durumda!</b> Bu tur hamle yapamadı.";
      bossState = "normal";
    } 
    else if (bossState === "charging") {
      const heavyAtk = Math.floor(currentBoss.atk * 2.8 + Math.random() * 15);
      if (activeShield) {
        bossLog = `🛡️ Boss GÜÇLÜ SALDIRISINI yaptı ama <b>MUTLAK KALKANIN</b> tüm hasarı emdi!`;
        activeShield = false; 
      } else if (isDefending) {
        const blockedDmg = Math.floor(heavyAtk * 0.15); 
        playerHP -= blockedDmg;
        bossLog = `💥 Boss GÜÇLÜ SALDIRISINI yaptı ama <b>MÜKEMMEL SAVUNDUN!</b> Sadece ${blockedDmg} hasar aldın.<br>💫 Boss dengesini kaybetti ve <b>SERSEMLEDİ!</b>`;
        bossState = "stunned"; playerFocus += 1; 
      } else {
        playerHP -= heavyAtk;
        bossLog = `⚠️ <b>ÖLÜMCÜL DARBE!</b> Savunmasız yakalandın: <b>-${heavyAtk} HP</b>`;
        bossState = "normal";
      }
    } 
    else {
      if (Math.random() < 0.35) {
        bossState = "charging";
        bossLog = "⚠️ <b>DİKKAT!</b> Boss derin bir nefes alıyor ve <b>ÖLÜMCÜL BİR SALDIRI</b> hazırlığına başladı!";
      } else {
        let dmg = Math.floor(currentBoss.atk + Math.random() * 8);
        if (activeShield) {
          bossLog = `🛡️ Boss saldırdı, <b>YETENEĞİN (KALKAN)</b> saldırıyı tamamen blokladı!`;
          activeShield = false;
        } else if (isDefending) {
          dmg = Math.floor(dmg * 0.3); bossLog = `🛡️ Boss saldırdı, kalkanınla blokladın: <b>-${dmg} HP</b>`;
          playerHP -= dmg;
        } else {
          bossLog = `💥 Boss saldırdı: <b>-${dmg} HP</b>`;
          playerHP -= dmg;
        }
      }
    }

    for (let i = 0; i < 4; i++) { if (skillCooldowns[i] > 0) skillCooldowns[i]--; }
    updateCombatSkillsUI();

    if (playerHP <= 0) {
      playerHP = 0; updateBossUI();
      setCombatMsg(`${playerLog}<br><br>${bossLog}<br><br>💀 <b>YENİLDİN!</b> Canın tükendi.`);
      setTimeout(() => loseBossFight(), 1500);
      return;
    }

    setCombatMsg(`${playerLog}<br><br>${bossLog}`);
    updateBossUI();
  }

  function winBossFight() {
    bossModal.classList.add("hidden"); 
    bossesDefeated += 1; 
    logHistory(`🐉 Boss yenildi: ${currentBoss.name}`);
    
    // MİSTİK İTEM DÜŞME KONTROLÜ (Her 2 Boss'ta bir düşecek şekilde ayarlandı)
    let reward;
    if (bossesDefeated % 2 === 0) {
      reward = generateTrueMysticItem(bossesDefeated);
      showRewardPopup("🏆 Şanslı Zafer: Destansı Mistik Eşya!", reward.name);
    } else {
      // Normal ödül/item simülasyonu ya da standart bildirim
      showRewardPopup("🏆 Zafer Kazandın!", "Bir sonraki zaferinde mistik eşya şansın var!");
      reward = null;
    }
    
    if (reward) inventory.push(reward);
    save(); 
    updateUI();
  }

  function loseBossFight() {
    bossModal.classList.add("hidden"); logHistory(`💀 Boss'a yenildin: ${currentBoss.name}`);
    showRewardPopup("💀 Yenilgi", "Mağazadan daha iyi ekipmanlar alıp tekrar dene!"); updateUI();
  }

  function generateTrueMysticItem(tierLevel) {
    const slots = ["helmet","chest","legs","gloves","boots","weapon","secondaryWeapon","amulet"];
    const slot = slots[Math.floor(Math.random() * slots.length)];
    const basePower = tierLevel * 30; const stats = {};
    ["STR","AGI","INT","VIT","LUCK"].forEach(s => { stats[s] = Math.floor(basePower * 0.5 + Math.random() * (basePower * 0.7)); });
    const mysticEpicNames = { helmet: "Kızıl Kıyamet Tacı", chest: "Ölümsüz Ejderha Zırhı", legs: "Hiçlik Yürüyücüsü Dizliği", gloves: "Ruh Emen Eldiven", boots: "Zamanı Büken Bot", weapon: "Tanrı Katili", secondaryWeapon: "Kaderin Sol Eli", amulet: "Cehennem Kalbi Madalyonu" };
    return { id: crypto.randomUUID(), name: `${mysticEpicNames[slot]} +${tierLevel}`, slot, tier: 5 + tierLevel, rarity: "Mystic", rarityGlow: "glow-legendary", cost: 0, power: basePower * 6, stats, img: `images/mystic/${slot}.png` };
  }

});
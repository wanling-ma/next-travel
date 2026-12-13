/* =========================================================
   Next Travel — 離線儲存模組
   將所有旅程與行程資料安全保存在裝置本機的瀏覽器儲存空間內
   ========================================================= */

(function (global) {
  "use strict";

  var STORAGE_KEY = "next_travel_data_v1";
  var MS_PER_DAY = 24 * 60 * 60 * 1000;
  var DEFAULT_PACKING_GROUP_NAME = "小包包";
  var LEGACY_PACKING_GROUP_NAME = "隨身行李";
  var DEFAULT_PACKING_NAMES = ["充電線", "行動電源"];
  var idCounter = 0;

  function createEmptyStore() {
    return {
      version: 1,
      trips: []
    };
  }

  function generateId(prefix) {
    idCounter += 1;
    var timePart = Date.now().toString(36);
    var randPart = Math.random().toString(36).slice(2, 6);
    return prefix + "_" + timePart + "_" + idCounter.toString(36) + "_" + randPart;
  }

  function parseLocalDate(dateStr) {
    var parts = String(dateStr).split("-");
    if (parts.length !== 3) return null;
    var y = Number(parts[0]);
    var m = Number(parts[1]);
    var d = Number(parts[2]);
    if (!y || !m || !d) return null;
    return new Date(y, m - 1, d);
  }

  function formatDateYmd(dateObj) {
    var y = dateObj.getFullYear();
    var m = String(dateObj.getMonth() + 1).padStart(2, "0");
    var d = String(dateObj.getDate()).padStart(2, "0");
    return y + "-" + m + "-" + d;
  }

  function addDaysToYmd(dateStr, offsetDays) {
    var d = parseLocalDate(dateStr);
    if (!d) return dateStr;
    d.setDate(d.getDate() + offsetDays);
    return formatDateYmd(d);
  }

  function calcDayCount(startDate, endDate) {
    var start = parseLocalDate(startDate);
    var end = parseLocalDate(endDate);
    if (!start || !end) return 1;
    var diff = Math.round((end.getTime() - start.getTime()) / MS_PER_DAY) + 1;
    return diff >= 1 ? diff : 1;
  }

  function sanitizeItineraryItem(raw) {
    if (!raw || typeof raw !== "object") return null;
    var location = typeof raw.location === "string" ? raw.location.trim() : "";
    if (!location) return null;

    return {
      id: typeof raw.id === "string" && raw.id.trim() ? raw.id.trim() : generateId("item"),
      time: typeof raw.time === "string" ? raw.time.trim() : "",
      location: location,
      note: typeof raw.note === "string" ? raw.note.trim() : ""
    };
  }

  function sanitizeDays(rawDays, startDate, endDate) {
    var expectedCount = calcDayCount(startDate, endDate);
    var days = [];
    var changed = !Array.isArray(rawDays);

    if (Array.isArray(rawDays)) {
      for (var i = 0; i < rawDays.length; i++) {
        var rawDay = rawDays[i];
        var items = [];
        if (rawDay && Array.isArray(rawDay.items)) {
          items = rawDay.items
            .map(sanitizeItineraryItem)
            .filter(function (x) { return x !== null; });
        } else {
          changed = true;
        }
        var hasValidId = rawDay && typeof rawDay.id === "string" && rawDay.id.trim();
        if (!hasValidId) {
          changed = true;
        }
        days.push({
          id: hasValidId ? rawDay.id.trim() : generateId("day"),
          items: items
        });
      }
    }

    while (days.length < expectedCount) {
      days.push({ id: generateId("day"), items: [] });
      changed = true;
    }

    return { days: days, changed: changed };
  }

  function createDefaultPackingList() {
    return DEFAULT_PACKING_NAMES.map(function (name) {
      return {
        id: generateId("pack"),
        name: name,
        packed: false
      };
    });
  }

  function createDefaultPackingGroups() {
    return [
      {
        id: generateId("packgrp"),
        name: DEFAULT_PACKING_GROUP_NAME,
        items: createDefaultPackingList()
      }
    ];
  }

  function sanitizeShoppingItem(raw) {
    if (!raw || typeof raw !== "object") return null;
    var name = typeof raw.name === "string" ? raw.name.trim() : "";
    if (!name) return null;

    var budgetAmount = null;
    if (typeof raw.budgetAmount === "number" && isFinite(raw.budgetAmount) && raw.budgetAmount >= 0) {
      budgetAmount = raw.budgetAmount;
    }

    var actualAmount = null;
    if (typeof raw.actualAmount === "number" && isFinite(raw.actualAmount) && raw.actualAmount >= 0) {
      actualAmount = raw.actualAmount;
    }

    var photoDataUrl =
      typeof raw.photoDataUrl === "string" && raw.photoDataUrl.indexOf("data:image/") === 0
        ? raw.photoDataUrl
        : "";

    return {
      id: typeof raw.id === "string" && raw.id.trim() ? raw.id.trim() : generateId("shop"),
      name: name,
      store: typeof raw.store === "string" ? raw.store.trim() : "",
      budgetAmount: budgetAmount,
      actualAmount: actualAmount,
      currency: typeof raw.currency === "string" && raw.currency.trim() ? raw.currency.trim() : "JPY",
      photoDataUrl: photoDataUrl,
      bought: Boolean(raw.bought)
    };
  }

  function sanitizePackingItem(raw) {
    if (!raw || typeof raw !== "object") return null;
    var name = typeof raw.name === "string" ? raw.name.trim() : "";
    if (!name) return null;

    return {
      id: typeof raw.id === "string" && raw.id.trim() ? raw.id.trim() : generateId("pack"),
      name: name,
      packed: Boolean(raw.packed)
    };
  }

  function sanitizePackingGroup(raw) {
    if (!raw || typeof raw !== "object") return null;
    var name = typeof raw.name === "string" ? raw.name.trim() : "";
    if (!name) return null;

    var items = Array.isArray(raw.items)
      ? raw.items.map(sanitizePackingItem).filter(function (x) { return x !== null; })
      : [];

    return {
      id: typeof raw.id === "string" && raw.id.trim() ? raw.id.trim() : generateId("packgrp"),
      name: name,
      items: items
    };
  }

  function sanitizeTrip(raw) {
    if (!raw || typeof raw !== "object") return null;

    var id = typeof raw.id === "string" && raw.id.trim() ? raw.id.trim() : null;
    var name = typeof raw.name === "string" ? raw.name.trim() : "";
    var startDate = typeof raw.startDate === "string" ? raw.startDate.trim() : "";
    var endDate = typeof raw.endDate === "string" ? raw.endDate.trim() : "";

    if (!id || !name || !startDate || !endDate) return null;

    var hasUnscheduled = Array.isArray(raw.unscheduled);
    var unscheduled = hasUnscheduled
      ? raw.unscheduled.map(sanitizeItineraryItem).filter(function (x) { return x !== null; })
      : [];

    var hasShoppingList = Array.isArray(raw.shoppingList);
    var shoppingList = hasShoppingList
      ? raw.shoppingList.map(sanitizeShoppingItem).filter(function (x) { return x !== null; })
      : [];

    var hasPackingGroups = Array.isArray(raw.packingGroups);
    var packingGroups;
    if (hasPackingGroups) {
      packingGroups = raw.packingGroups
        .map(sanitizePackingGroup)
        .filter(function (x) { return x !== null; });
    } else if (Array.isArray(raw.packingList)) {
      var legacyItems = raw.packingList
        .map(sanitizePackingItem)
        .filter(function (x) { return x !== null; });
      packingGroups = legacyItems.length > 0
        ? [{ id: generateId("packgrp"), name: LEGACY_PACKING_GROUP_NAME, items: legacyItems }]
        : [];
    } else {
      packingGroups = createDefaultPackingGroups();
    }

    var daysResult = sanitizeDays(raw.days, startDate, endDate);
    var sanitizedTrip = Object.assign({}, raw, {
      id: id,
      name: name,
      startDate: startDate,
      endDate: endDate,
      destination: typeof raw.destination === "string" ? raw.destination.trim() : "",
      note: typeof raw.note === "string" ? raw.note.trim() : "",
      days: daysResult.days,
      unscheduled: unscheduled,
      shoppingList: shoppingList,
      packingGroups: packingGroups
    });
    delete sanitizedTrip.packingList;

    return {
      changed: !hasUnscheduled || !hasShoppingList || !hasPackingGroups || daysResult.changed,
      trip: sanitizedTrip
    };
  }

  function loadStore() {
    try {
      var rawText = global.localStorage.getItem(STORAGE_KEY);
      if (!rawText) {
        return { ok: true, store: createEmptyStore() };
      }

      var parsed = JSON.parse(rawText);
      if (!parsed || !Array.isArray(parsed.trips)) {
        return {
          ok: false,
          error: "裝置內的舊資料格式異常，為保護資料已暫停覆寫。",
          store: createEmptyStore()
        };
      }

      var needsSave = false;
      var trips = [];
      for (var i = 0; i < parsed.trips.length; i++) {
        var sanitized = sanitizeTrip(parsed.trips[i]);
        if (sanitized) {
          trips.push(sanitized.trip);
          if (sanitized.changed) {
            needsSave = true;
          }
        }
      }

      var store = {
        version: typeof parsed.version === "number" ? parsed.version : 1,
        trips: trips
      };

      // 將階段一舊旅程補齊的天數編號一次存回本機，避免後續新增行程找不到天數
      if (needsSave) {
        saveStore(store);
      }

      return {
        ok: true,
        store: store
      };
    } catch (err) {
      return {
        ok: false,
        error: "無法讀取裝置內的離線資料，請確認瀏覽器未封鎖儲存空間。",
        store: createEmptyStore()
      };
    }
  }

  function saveStore(store) {
    try {
      global.localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
      return { ok: true };
    } catch (err) {
      if (err && (err.name === "QuotaExceededError" || err.code === 22)) {
        return {
          ok: false,
          error: "裝置儲存空間已滿（可能是照片較多），建議移除部分採買照片或先備份舊旅程。"
        };
      }
      return {
        ok: false,
        error: "儲存失敗，可能是裝置儲存空間不足或處於無痕／私密瀏覽模式。"
      };
    }
  }

  function getTrips() {
    return loadStore();
  }

  function createTrip(input) {
    var loaded = loadStore();
    if (!loaded.ok) return loaded;

    var nowIso = new Date().toISOString();
    var dayCount = calcDayCount(input.startDate, input.endDate);
    var days = [];
    for (var i = 0; i < dayCount; i++) {
      days.push({ id: generateId("day"), items: [] });
    }

    var newTrip = {
      id: generateId("trip"),
      name: input.name.trim(),
      startDate: input.startDate,
      endDate: input.endDate,
      destination: (input.destination || "").trim(),
      note: (input.note || "").trim(),
      days: days,
      unscheduled: [],
      shoppingList: [],
      packingGroups: createDefaultPackingGroups(),
      createdAt: nowIso,
      updatedAt: nowIso
    };

    loaded.store.trips.push(newTrip);
    var saved = saveStore(loaded.store);
    if (!saved.ok) return saved;

    return { ok: true, trip: newTrip, trips: loaded.store.trips };
  }

  /* 修改旅程資訊時，依新日期妥善保留既有行程；若縮短天數，多出天數的行程自動移回待排區 */
  function updateTrip(tripId, input) {
    var loaded = loadStore();
    if (!loaded.ok) return loaded;

    var targetIndex = loaded.store.trips.findIndex(function (t) {
      return t.id === tripId;
    });

    if (targetIndex === -1) {
      return { ok: false, error: "找不到要編輯的旅程，可能已被移除。" };
    }

    var existing = loaded.store.trips[targetIndex];
    var newDayCount = calcDayCount(input.startDate, input.endDate);
    var existingDays = Array.isArray(existing.days) ? existing.days.slice() : [];
    var nextUnscheduled = Array.isArray(existing.unscheduled) ? existing.unscheduled.slice() : [];
    var migratedCount = 0;

    if (existingDays.length > newDayCount) {
      for (var i = newDayCount; i < existingDays.length; i++) {
        var extraItems = existingDays[i].items || [];
        if (extraItems.length > 0) {
          nextUnscheduled = nextUnscheduled.concat(extraItems);
          migratedCount += extraItems.length;
        }
      }
      existingDays = existingDays.slice(0, newDayCount);
    } else {
      while (existingDays.length < newDayCount) {
        existingDays.push({ id: generateId("day"), items: [] });
      }
    }

    var updated = Object.assign({}, existing, {
      name: input.name.trim(),
      startDate: input.startDate,
      endDate: input.endDate,
      destination: (input.destination || "").trim(),
      note: (input.note || "").trim(),
      days: existingDays,
      unscheduled: nextUnscheduled,
      updatedAt: new Date().toISOString()
    });

    loaded.store.trips[targetIndex] = updated;
    var saved = saveStore(loaded.store);
    if (!saved.ok) return saved;

    return {
      ok: true,
      trip: updated,
      trips: loaded.store.trips,
      migratedCount: migratedCount
    };
  }

  function deleteTrip(tripId) {
    var loaded = loadStore();
    if (!loaded.ok) return loaded;

    var nextTrips = loaded.store.trips.filter(function (t) {
      return t.id !== tripId;
    });

    loaded.store.trips = nextTrips;
    var saved = saveStore(loaded.store);
    if (!saved.ok) return saved;

    return { ok: true, trips: nextTrips };
  }

  /* =========================================================
     第二層「行程」資料操作
     ========================================================= */
  function mutateTrip(tripId, mutator) {
    var loaded = loadStore();
    if (!loaded.ok) return loaded;

    var idx = loaded.store.trips.findIndex(function (t) {
      return t.id === tripId;
    });
    if (idx === -1) {
      return { ok: false, error: "找不到這趟旅程。" };
    }

    var trip = loaded.store.trips[idx];
    var outcome = mutator(trip);
    if (outcome && outcome.ok === false) {
      return outcome;
    }

    trip.updatedAt = new Date().toISOString();
    loaded.store.trips[idx] = trip;

    var saved = saveStore(loaded.store);
    if (!saved.ok) return saved;

    return Object.assign({ ok: true, trip: trip, trips: loaded.store.trips }, outcome || {});
  }

  function findContainerList(trip, containerId) {
    if (containerId === "unscheduled") {
      return trip.unscheduled;
    }
    var day = trip.days.find(function (d) { return d.id === containerId; });
    return day ? day.items : null;
  }

  function addItineraryItem(tripId, targetContainerId, input) {
    return mutateTrip(tripId, function (trip) {
      var list = findContainerList(trip, targetContainerId);
      if (!list) {
        return { ok: false, error: "找不到指定的天數或待排區。" };
      }

      var item = {
        id: generateId("item"),
        time: (input.time || "").trim(),
        location: input.location.trim(),
        note: (input.note || "").trim()
      };

      list.push(item);
      return { item: item };
    });
  }

  function updateItineraryItem(tripId, itemId, targetContainerId, input) {
    return mutateTrip(tripId, function (trip) {
      var currentContainerId = null;
      var currentIndex = -1;
      var foundItem = null;

      var uIdx = trip.unscheduled.findIndex(function (x) { return x.id === itemId; });
      if (uIdx !== -1) {
        currentContainerId = "unscheduled";
        currentIndex = uIdx;
        foundItem = trip.unscheduled[uIdx];
      } else {
        for (var i = 0; i < trip.days.length; i++) {
          var dIdx = trip.days[i].items.findIndex(function (x) { return x.id === itemId; });
          if (dIdx !== -1) {
            currentContainerId = trip.days[i].id;
            currentIndex = dIdx;
            foundItem = trip.days[i].items[dIdx];
            break;
          }
        }
      }

      if (!foundItem) {
        return { ok: false, error: "找不到要編輯的行程。" };
      }

      var updatedItem = Object.assign({}, foundItem, {
        time: (input.time || "").trim(),
        location: input.location.trim(),
        note: (input.note || "").trim()
      });

      if (targetContainerId === currentContainerId) {
        var sameList = findContainerList(trip, currentContainerId);
        sameList[currentIndex] = updatedItem;
      } else {
        var oldList = findContainerList(trip, currentContainerId);
        var newList = findContainerList(trip, targetContainerId);
        if (!newList) {
          return { ok: false, error: "找不到指定的目標天數。" };
        }
        oldList.splice(currentIndex, 1);
        newList.push(updatedItem);
      }

      return { item: updatedItem };
    });
  }

  function deleteItineraryItem(tripId, itemId) {
    return mutateTrip(tripId, function (trip) {
      var uIdx = trip.unscheduled.findIndex(function (x) { return x.id === itemId; });
      if (uIdx !== -1) {
        trip.unscheduled.splice(uIdx, 1);
        return {};
      }

      for (var i = 0; i < trip.days.length; i++) {
        var dIdx = trip.days[i].items.findIndex(function (x) { return x.id === itemId; });
        if (dIdx !== -1) {
          trip.days[i].items.splice(dIdx, 1);
          return {};
        }
      }

      return { ok: false, error: "找不到要刪除的行程。" };
    });
  }

  function moveItineraryItem(tripId, params) {
    return mutateTrip(tripId, function (trip) {
      var fromList = findContainerList(trip, params.fromContainerId);
      var toList = findContainerList(trip, params.toContainerId);
      if (!fromList || !toList) {
        return { ok: false, error: "找不到來源或目標位置。" };
      }

      var fromIndex = fromList.findIndex(function (x) { return x.id === params.itemId; });
      if (fromIndex === -1) {
        return { ok: false, error: "找不到要移動的行程。" };
      }

      var moved = fromList.splice(fromIndex, 1)[0];

      var insertIndex = typeof params.toIndex === "number" ? params.toIndex : toList.length;
      if (params.fromContainerId === params.toContainerId && fromIndex < insertIndex) {
        insertIndex -= 1;
      }
      if (insertIndex < 0) insertIndex = 0;
      if (insertIndex > toList.length) insertIndex = toList.length;

      toList.splice(insertIndex, 0, moved);
      return {};
    });
  }

  function addDay(tripId) {
    return mutateTrip(tripId, function (trip) {
      trip.days.push({ id: generateId("day"), items: [] });
      trip.endDate = addDaysToYmd(trip.startDate, trip.days.length - 1);
      return {};
    });
  }

  function deleteDay(tripId, dayId) {
    return mutateTrip(tripId, function (trip) {
      if (trip.days.length <= 1) {
        return { ok: false, error: "旅程至少需要保留一天。" };
      }

      var dayIndex = trip.days.findIndex(function (d) { return d.id === dayId; });
      if (dayIndex === -1) {
        return { ok: false, error: "找不到要刪除的天數。" };
      }

      var targetDay = trip.days[dayIndex];
      var movedCount = targetDay.items.length;
      if (movedCount > 0) {
        trip.unscheduled = trip.unscheduled.concat(targetDay.items);
      }

      trip.days.splice(dayIndex, 1);
      trip.endDate = addDaysToYmd(trip.startDate, trip.days.length - 1);

      return { movedCount: movedCount };
    });
  }

  function reorderDay(tripId, dayId, toIndex) {
    return mutateTrip(tripId, function (trip) {
      if (!reorderListItem(trip.days, dayId, toIndex)) {
        return { ok: false, error: "找不到要調整順序的天數。" };
      }
      return {};
    });
  }

  /* =========================================================
     共用單一清單拖曳排序輔助
     ========================================================= */
  function reorderListItem(list, itemId, toIndex) {
    var fromIndex = list.findIndex(function (x) { return x.id === itemId; });
    if (fromIndex === -1) return false;

    var moved = list.splice(fromIndex, 1)[0];
    var insertIndex = typeof toIndex === "number" ? toIndex : list.length;
    if (fromIndex < insertIndex) {
      insertIndex -= 1;
    }
    if (insertIndex < 0) insertIndex = 0;
    if (insertIndex > list.length) insertIndex = list.length;

    list.splice(insertIndex, 0, moved);
    return true;
  }

  /* =========================================================
     第二層「採買清單」資料操作
     ========================================================= */
  function addShoppingItem(tripId, input) {
    return mutateTrip(tripId, function (trip) {
      var isBought = Boolean(input.bought);
      var item = {
        id: generateId("shop"),
        name: input.name.trim(),
        store: (input.store || "").trim(),
        budgetAmount: typeof input.budgetAmount === "number" && isFinite(input.budgetAmount) && input.budgetAmount >= 0
          ? input.budgetAmount
          : null,
        actualAmount: isBought && typeof input.actualAmount === "number" && isFinite(input.actualAmount) && input.actualAmount >= 0
          ? input.actualAmount
          : null,
        currency: input.currency || "JPY",
        photoDataUrl: input.photoDataUrl || "",
        bought: isBought
      };
      trip.shoppingList.push(item);
      return { item: item };
    });
  }

  function updateShoppingItem(tripId, itemId, input) {
    return mutateTrip(tripId, function (trip) {
      var idx = trip.shoppingList.findIndex(function (x) { return x.id === itemId; });
      if (idx === -1) {
        return { ok: false, error: "找不到要編輯的採買品項。" };
      }

      var isBought = Boolean(input.bought);
      var nextActual = null;
      if (isBought && typeof input.actualAmount === "number" && isFinite(input.actualAmount) && input.actualAmount >= 0) {
        nextActual = input.actualAmount;
      }

      trip.shoppingList[idx] = Object.assign({}, trip.shoppingList[idx], {
        name: input.name.trim(),
        store: (input.store || "").trim(),
        budgetAmount: typeof input.budgetAmount === "number" && isFinite(input.budgetAmount) && input.budgetAmount >= 0
          ? input.budgetAmount
          : null,
        actualAmount: nextActual,
        currency: input.currency || "JPY",
        photoDataUrl: input.photoDataUrl || "",
        bought: isBought
      });
      return { item: trip.shoppingList[idx] };
    });
  }

  function toggleShoppingBought(tripId, itemId) {
    return mutateTrip(tripId, function (trip) {
      var item = trip.shoppingList.find(function (x) { return x.id === itemId; });
      if (!item) {
        return { ok: false, error: "找不到該採買品項。" };
      }
      item.bought = !item.bought;
      return { item: item };
    });
  }

  function deleteShoppingItem(tripId, itemId) {
    return mutateTrip(tripId, function (trip) {
      var idx = trip.shoppingList.findIndex(function (x) { return x.id === itemId; });
      if (idx === -1) {
        return { ok: false, error: "找不到要刪除的採買品項。" };
      }
      trip.shoppingList.splice(idx, 1);
      return {};
    });
  }

  function reorderShoppingItem(tripId, itemId, toIndex) {
    return mutateTrip(tripId, function (trip) {
      if (!reorderListItem(trip.shoppingList, itemId, toIndex)) {
        return { ok: false, error: "找不到要調整順序的採買品項。" };
      }
      return {};
    });
  }

  /* =========================================================
     第二層「準備物品」行李分類與物品資料操作
     ========================================================= */
  function ensurePackingGroups(trip) {
    if (!Array.isArray(trip.packingGroups)) {
      trip.packingGroups = [];
    }
    return trip.packingGroups;
  }

  function findPackingGroup(trip, groupId) {
    var groups = ensurePackingGroups(trip);
    return groups.find(function (g) { return g.id === groupId; }) || null;
  }

  function addPackingGroup(tripId, input) {
    return mutateTrip(tripId, function (trip) {
      var groups = ensurePackingGroups(trip);
      var group = {
        id: generateId("packgrp"),
        name: input.name.trim(),
        items: []
      };
      groups.push(group);
      return { group: group };
    });
  }

  function updatePackingGroup(tripId, groupId, input) {
    return mutateTrip(tripId, function (trip) {
      var group = findPackingGroup(trip, groupId);
      if (!group) {
        return { ok: false, error: "找不到要編輯的行李分類。" };
      }
      group.name = input.name.trim();
      return { group: group };
    });
  }

  function deletePackingGroup(tripId, groupId) {
    return mutateTrip(tripId, function (trip) {
      var groups = ensurePackingGroups(trip);
      var idx = groups.findIndex(function (g) { return g.id === groupId; });
      if (idx === -1) {
        return { ok: false, error: "找不到要刪除的行李分類。" };
      }
      groups.splice(idx, 1);
      return {};
    });
  }

  function addPackingItem(tripId, targetGroupId, input) {
    return mutateTrip(tripId, function (trip) {
      var group = findPackingGroup(trip, targetGroupId);
      if (!group) {
        return { ok: false, error: "找不到指定的行李分類。" };
      }
      var item = {
        id: generateId("pack"),
        name: input.name.trim(),
        packed: false
      };
      group.items.push(item);
      return { item: item };
    });
  }

  function updatePackingItem(tripId, itemId, targetGroupId, input) {
    return mutateTrip(tripId, function (trip) {
      var groups = ensurePackingGroups(trip);
      var currentGroup = null;
      var currentIndex = -1;
      var foundItem = null;

      for (var i = 0; i < groups.length; i++) {
        var idx = groups[i].items.findIndex(function (x) { return x.id === itemId; });
        if (idx !== -1) {
          currentGroup = groups[i];
          currentIndex = idx;
          foundItem = groups[i].items[idx];
          break;
        }
      }

      if (!foundItem) {
        return { ok: false, error: "找不到要編輯的物品。" };
      }

      var updatedItem = Object.assign({}, foundItem, {
        name: input.name.trim()
      });

      if (targetGroupId === currentGroup.id) {
        currentGroup.items[currentIndex] = updatedItem;
      } else {
        var targetGroup = findPackingGroup(trip, targetGroupId);
        if (!targetGroup) {
          return { ok: false, error: "找不到指定的行李分類。" };
        }
        currentGroup.items.splice(currentIndex, 1);
        targetGroup.items.push(updatedItem);
      }

      return { item: updatedItem };
    });
  }

  function togglePackingPacked(tripId, itemId) {
    return mutateTrip(tripId, function (trip) {
      var groups = ensurePackingGroups(trip);
      for (var i = 0; i < groups.length; i++) {
        var item = groups[i].items.find(function (x) { return x.id === itemId; });
        if (item) {
          item.packed = !item.packed;
          return { item: item };
        }
      }
      return { ok: false, error: "找不到該準備物品。" };
    });
  }

  function deletePackingItem(tripId, itemId) {
    return mutateTrip(tripId, function (trip) {
      var groups = ensurePackingGroups(trip);
      for (var i = 0; i < groups.length; i++) {
        var idx = groups[i].items.findIndex(function (x) { return x.id === itemId; });
        if (idx !== -1) {
          groups[i].items.splice(idx, 1);
          return {};
        }
      }
      return { ok: false, error: "找不到要刪除的物品。" };
    });
  }

  function movePackingItem(tripId, params) {
    return mutateTrip(tripId, function (trip) {
      var fromGroup = findPackingGroup(trip, params.fromGroupId);
      var toGroup = findPackingGroup(trip, params.toGroupId);
      if (!fromGroup || !toGroup) {
        return { ok: false, error: "找不到來源或目標行李分類。" };
      }

      var fromIndex = fromGroup.items.findIndex(function (x) { return x.id === params.itemId; });
      if (fromIndex === -1) {
        return { ok: false, error: "找不到要移動的物品。" };
      }

      var moved = fromGroup.items.splice(fromIndex, 1)[0];

      var insertIndex = typeof params.toIndex === "number" ? params.toIndex : toGroup.items.length;
      if (params.fromGroupId === params.toGroupId && fromIndex < insertIndex) {
        insertIndex -= 1;
      }
      if (insertIndex < 0) insertIndex = 0;
      if (insertIndex > toGroup.items.length) insertIndex = toGroup.items.length;

      toGroup.items.splice(insertIndex, 0, moved);
      return {};
    });
  }

  /* =========================================================
     階段四：離線雙軌備份與還原
     ========================================================= */
  function countTripPhotos(trip) {
    if (!trip || !Array.isArray(trip.shoppingList)) return 0;
    var count = 0;
    for (var i = 0; i < trip.shoppingList.length; i++) {
      if (trip.shoppingList[i] && trip.shoppingList[i].photoDataUrl) {
        count += 1;
      }
    }
    return count;
  }

  function countTripsPhotos(trips) {
    var total = 0;
    for (var i = 0; i < trips.length; i++) {
      total += countTripPhotos(trips[i]);
    }
    return total;
  }

  function sanitizeFilenamePart(text, fallback) {
    var cleaned = String(text || "")
      .trim()
      .replace(/[\\/:*?"<>|\u0000-\u001F]+/g, "_")
      .replace(/\s+/g, "_")
      .replace(/_+/g, "_")
      .replace(/^_+|_+$/g, "");
    if (!cleaned) return fallback;
    return cleaned.slice(0, 36);
  }

  function cloneTripForExport(trip) {
    return JSON.parse(JSON.stringify(trip));
  }

  function sanitizeImportedTrip(raw) {
    if (!raw || typeof raw !== "object") return null;

    var name = typeof raw.name === "string" ? raw.name.trim() : "";
    var startDate = typeof raw.startDate === "string" ? raw.startDate.trim() : "";
    var endDate = typeof raw.endDate === "string" ? raw.endDate.trim() : "";
    if (!name || !startDate || !endDate) return null;

    var startObj = parseLocalDate(startDate);
    var endObj = parseLocalDate(endDate);
    if (!startObj || !endObj) return null;
    if (formatDateYmd(startObj) !== startDate || formatDateYmd(endObj) !== endDate) return null;
    if (endObj.getTime() < startObj.getTime()) return null;

    var withId = Object.assign({}, raw, {
      id: typeof raw.id === "string" && raw.id.trim() ? raw.id.trim() : generateId("trip")
    });
    var sanitized = sanitizeTrip(withId);
    return sanitized ? sanitized.trip : null;
  }

  function exportSingleTripBackup(tripId) {
    var loaded = loadStore();
    if (!loaded.ok) return loaded;

    var trip = loaded.store.trips.find(function (t) { return t.id === tripId; });
    if (!trip) {
      return { ok: false, error: "找不到要匯出的旅程。" };
    }

    var exportedTrip = cloneTripForExport(trip);
    var payload = {
      app: "Next Travel",
      backupType: "single",
      schemaVersion: 1,
      exportedAt: new Date().toISOString(),
      trip: exportedTrip
    };

    var todayStr = formatDateYmd(new Date());
    var safeName = sanitizeFilenamePart(exportedTrip.name, "旅程");
    var filename = "NextTravel_" + safeName + "_" + todayStr + ".json";

    return {
      ok: true,
      filename: filename,
      jsonText: JSON.stringify(payload, null, 2),
      tripName: exportedTrip.name,
      photoCount: countTripPhotos(exportedTrip)
    };
  }

  function exportAllTripsBackup() {
    var loaded = loadStore();
    if (!loaded.ok) return loaded;

    var trips = loaded.store.trips.map(cloneTripForExport);
    var payload = {
      app: "Next Travel",
      backupType: "all",
      schemaVersion: 1,
      exportedAt: new Date().toISOString(),
      trips: trips
    };

    var todayStr = formatDateYmd(new Date());
    var filename = "NextTravel_全部備份_" + todayStr + ".json";

    return {
      ok: true,
      filename: filename,
      jsonText: JSON.stringify(payload, null, 2),
      tripCount: trips.length,
      photoCount: countTripsPhotos(trips)
    };
  }

  function inspectBackupText(rawText) {
    if (typeof rawText !== "string" || !rawText.trim()) {
      return { ok: false, error: "這個檔案是空的，無法讀取備份資料。" };
    }

    var parsed;
    try {
      parsed = JSON.parse(rawText);
    } catch (err) {
      return {
        ok: false,
        error: "這個檔案不是正確的 Next Travel 備份檔，請確認是否選錯檔案。"
      };
    }

    if (!parsed || typeof parsed !== "object") {
      return {
        ok: false,
        error: "備份檔格式不正確，無法讀取內容。"
      };
    }

    var detectedType = null;
    var rawTrips = [];

    if (parsed.backupType === "single" && parsed.trip && typeof parsed.trip === "object") {
      detectedType = "single";
      rawTrips = [parsed.trip];
    } else if (
      (parsed.backupType === "all" || Array.isArray(parsed.trips)) &&
      Array.isArray(parsed.trips)
    ) {
      detectedType = "all";
      rawTrips = parsed.trips;
    } else if (parsed.trip && typeof parsed.trip === "object") {
      detectedType = "single";
      rawTrips = [parsed.trip];
    } else if (typeof parsed.name === "string" && typeof parsed.startDate === "string") {
      detectedType = "single";
      rawTrips = [parsed];
    } else {
      return {
        ok: false,
        error: "找不到旅程資料，請確認這是由 Next Travel 匯出的備份檔。"
      };
    }

    var validTrips = [];
    for (var i = 0; i < rawTrips.length; i++) {
      var sanitized = sanitizeImportedTrip(rawTrips[i]);
      if (sanitized) {
        validTrips.push(sanitized);
      }
    }

    if (detectedType === "single" && validTrips.length === 0) {
      return {
        ok: false,
        error: "這份單一旅程備份檔缺少必要欄位（名稱或日期），無法匯入。"
      };
    }

    if (detectedType === "all" && rawTrips.length > 0 && validTrips.length === 0) {
      return {
        ok: false,
        error: "這份備份檔裡的旅程資料格式不正確，為保護現有資料已取消匯入。"
      };
    }

    return {
      ok: true,
      backupType: detectedType,
      trips: validTrips,
      tripCount: validTrips.length,
      photoCount: countTripsPhotos(validTrips),
      exportedAt: typeof parsed.exportedAt === "string" ? parsed.exportedAt : ""
    };
  }

  function importSingleTripBackup(rawTrip) {
    var loaded = loadStore();
    if (!loaded.ok) return loaded;

    var sanitized = sanitizeImportedTrip(rawTrip);
    if (!sanitized) {
      return { ok: false, error: "這份旅程資料不完整，無法匯入。" };
    }

    var hasIdCollision = loaded.store.trips.some(function (t) {
      return t.id === sanitized.id;
    });

    var nowIso = new Date().toISOString();
    var tripToInsert = Object.assign({}, sanitized, {
      id: hasIdCollision ? generateId("trip") : sanitized.id,
      updatedAt: nowIso
    });

    if (!tripToInsert.createdAt) {
      tripToInsert.createdAt = nowIso;
    }

    loaded.store.trips.push(tripToInsert);
    var saved = saveStore(loaded.store);
    if (!saved.ok) return saved;

    return {
      ok: true,
      trip: tripToInsert,
      trips: loaded.store.trips,
      addedAsCopy: hasIdCollision,
      photoCount: countTripPhotos(tripToInsert)
    };
  }

  function importAllTripsBackup(rawTrips, mode) {
    if (!Array.isArray(rawTrips)) {
      return { ok: false, error: "備份資料格式錯誤，無法還原。" };
    }

    var loaded = loadStore();
    if (!loaded.ok) return loaded;

    var importMode = mode === "replace" ? "replace" : "merge";
    var validTrips = [];
    for (var i = 0; i < rawTrips.length; i++) {
      var sanitized = sanitizeImportedTrip(rawTrips[i]);
      if (sanitized) {
        validTrips.push(sanitized);
      }
    }

    if (importMode === "replace") {
      var seenIds = Object.create(null);
      var replacedTrips = [];
      for (var r = 0; r < validTrips.length; r++) {
        var rTrip = validTrips[r];
        if (seenIds[rTrip.id]) {
          rTrip = Object.assign({}, rTrip, { id: generateId("trip") });
        }
        seenIds[rTrip.id] = true;
        replacedTrips.push(rTrip);
      }

      loaded.store.trips = replacedTrips;
      var savedReplace = saveStore(loaded.store);
      if (!savedReplace.ok) return savedReplace;

      return {
        ok: true,
        mode: "replace",
        addedCount: replacedTrips.length,
        skippedCount: 0,
        totalCount: replacedTrips.length,
        photoCount: countTripsPhotos(replacedTrips),
        trips: replacedTrips
      };
    }

    var existingMap = Object.create(null);
    for (var e = 0; e < loaded.store.trips.length; e++) {
      existingMap[loaded.store.trips[e].id] = true;
    }

    var addedCount = 0;
    var skippedCount = 0;
    var addedPhotos = 0;

    for (var m = 0; m < validTrips.length; m++) {
      var mTrip = validTrips[m];
      if (existingMap[mTrip.id]) {
        skippedCount += 1;
        continue;
      }
      existingMap[mTrip.id] = true;
      loaded.store.trips.push(mTrip);
      addedCount += 1;
      addedPhotos += countTripPhotos(mTrip);
    }

    var savedMerge = saveStore(loaded.store);
    if (!savedMerge.ok) return savedMerge;

    return {
      ok: true,
      mode: "merge",
      addedCount: addedCount,
      skippedCount: skippedCount,
      totalCount: loaded.store.trips.length,
      photoCount: addedPhotos,
      trips: loaded.store.trips
    };
  }

  global.NextTravelStorage = {
    getTrips: getTrips,
    createTrip: createTrip,
    updateTrip: updateTrip,
    deleteTrip: deleteTrip,
    addItineraryItem: addItineraryItem,
    updateItineraryItem: updateItineraryItem,
    deleteItineraryItem: deleteItineraryItem,
    moveItineraryItem: moveItineraryItem,
    addDay: addDay,
    deleteDay: deleteDay,
    reorderDay: reorderDay,
    addShoppingItem: addShoppingItem,
    updateShoppingItem: updateShoppingItem,
    toggleShoppingBought: toggleShoppingBought,
    deleteShoppingItem: deleteShoppingItem,
    reorderShoppingItem: reorderShoppingItem,
    addPackingGroup: addPackingGroup,
    updatePackingGroup: updatePackingGroup,
    deletePackingGroup: deletePackingGroup,
    addPackingItem: addPackingItem,
    updatePackingItem: updatePackingItem,
    togglePackingPacked: togglePackingPacked,
    deletePackingItem: deletePackingItem,
    movePackingItem: movePackingItem,
    countTripsPhotos: countTripsPhotos,
    sanitizeFilenamePart: sanitizeFilenamePart,
    exportSingleTripBackup: exportSingleTripBackup,
    exportAllTripsBackup: exportAllTripsBackup,
    inspectBackupText: inspectBackupText,
    importSingleTripBackup: importSingleTripBackup,
    importAllTripsBackup: importAllTripsBackup
  };
})(window);

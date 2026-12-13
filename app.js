/* =========================================================
   Next Travel — 第一層「旅程總覽」與第二層「行程」互動控制
   ========================================================= */

(function () {
  "use strict";

  var WEEKDAY_NAMES = ["日", "一", "二", "三", "四", "五", "六"];
  var MS_PER_DAY = 24 * 60 * 60 * 1000;

  var state = {
    trips: [],
    currentView: "overview", // "overview" | "detail"
    activeTripId: null,
    activeTab: "itinerary",  // "itinerary" | "shopping" | "packing"
    editingTripId: null,
    editingItemId: null,
    editingItemContainerId: "unscheduled",
    editingShoppingId: null,
    shoppingPhotoDraft: "",
    isCompressingPhoto: false,
    editingPackingId: null,
    editingPackingGroupId: null,
    movingItemId: null,
    movingFromContainerId: null,
    pendingConfirmAction: null,
    backupImportIntent: null,
    pendingBackupData: null
  };

  /* =========================================================
     DOM 參照：第一層「旅程總覽」
     ========================================================= */
  var overviewView = document.getElementById("overviewView");
  var storageNoticeEl = document.getElementById("storageNotice");
  var overviewInfoNoticeEl = document.getElementById("overviewInfoNotice");
  var tripSummaryMetaEl = document.getElementById("tripSummaryMeta");
  var openIconGuideBtn = document.getElementById("openIconGuideBtn");
  var openBackupModalBtn = document.getElementById("openBackupModalBtn");
  var activeTripsSection = document.getElementById("activeTripsSection");
  var endedTripsSection = document.getElementById("endedTripsSection");
  var activeTripListEl = document.getElementById("activeTripList");
  var endedTripListEl = document.getElementById("endedTripList");
  var activeCountEl = document.getElementById("activeCount");
  var endedCountEl = document.getElementById("endedCount");
  var emptyStateEl = document.getElementById("emptyState");
  var addTripBtn = document.getElementById("addTripBtn");
  var emptyAddBtn = document.getElementById("emptyAddBtn");

  /* =========================================================
     DOM 參照：第二層「單趟旅程內部」
     ========================================================= */
  var tripDetailView = document.getElementById("tripDetailView");
  var backToOverviewBtn = document.getElementById("backToOverviewBtn");
  var detailStatusBadge = document.getElementById("detailStatusBadge");
  var detailTripTitle = document.getElementById("detailTripTitle");
  var detailTripDates = document.getElementById("detailTripDates");
  var detailNoticeEl = document.getElementById("detailNotice");
  var detailTabBtns = document.querySelectorAll(".detail-tab");
  var tabPanelItinerary = document.getElementById("tabPanelItinerary");
  var tabPanelShopping = document.getElementById("tabPanelShopping");
  var tabPanelPacking = document.getElementById("tabPanelPacking");
  var detailBottomBar = document.getElementById("detailBottomBar");
  var detailBottomBtnLabel = document.getElementById("detailBottomBtnLabel");

  var unscheduledListEl = document.getElementById("unscheduledList");
  var daysContainerEl = document.getElementById("daysContainer");
  var addUnscheduledItemBtn = document.getElementById("addUnscheduledItemBtn");
  var openShareItineraryBtn = document.getElementById("openShareItineraryBtn");
  var addDayBtn = document.getElementById("addDayBtn");
  var quickAddItemBtn = document.getElementById("quickAddItemBtn");

  var shoppingCountLabel = document.getElementById("shoppingCountLabel");
  var shoppingBudgetTotals = document.getElementById("shoppingBudgetTotals");
  var shoppingActualTotals = document.getElementById("shoppingActualTotals");
  var shoppingListEl = document.getElementById("shoppingListEl");
  var shoppingEmptyEl = document.getElementById("shoppingEmptyEl");

  var packingProgressText = document.getElementById("packingProgressText");
  var packingGroupsContainer = document.getElementById("packingGroupsContainer");
  var packingEmptyEl = document.getElementById("packingEmptyEl");
  var addPackingGroupBtn = document.getElementById("addPackingGroupBtn");

  /* =========================================================
     DOM 參照：彈出視窗
     ========================================================= */
  var tripModalBackdrop = document.getElementById("tripModalBackdrop");
  var tripModalTitle = document.getElementById("tripModalTitle");
  var closeTripModalBtn = document.getElementById("closeTripModalBtn");
  var cancelTripBtn = document.getElementById("cancelTripBtn");
  var tripForm = document.getElementById("tripForm");
  var tripIdInput = document.getElementById("tripIdInput");
  var tripNameInput = document.getElementById("tripNameInput");
  var tripStartInput = document.getElementById("tripStartInput");
  var tripEndInput = document.getElementById("tripEndInput");
  var tripDestinationInput = document.getElementById("tripDestinationInput");
  var tripNoteInput = document.getElementById("tripNoteInput");
  var tripFormError = document.getElementById("tripFormError");
  var saveTripBtn = document.getElementById("saveTripBtn");

  var itemModalBackdrop = document.getElementById("itemModalBackdrop");
  var itemModalTitle = document.getElementById("itemModalTitle");
  var closeItemModalBtn = document.getElementById("closeItemModalBtn");
  var cancelItemBtn = document.getElementById("cancelItemBtn");
  var itemForm = document.getElementById("itemForm");
  var itemTargetSelect = document.getElementById("itemTargetSelect");
  var itemTimeInput = document.getElementById("itemTimeInput");
  var clearItemTimeBtn = document.getElementById("clearItemTimeBtn");
  var itemLocationInput = document.getElementById("itemLocationInput");
  var itemNoteInput = document.getElementById("itemNoteInput");
  var itemFormError = document.getElementById("itemFormError");
  var saveItemBtn = document.getElementById("saveItemBtn");

  var moveModalBackdrop = document.getElementById("moveModalBackdrop");
  var closeMoveModalBtn = document.getElementById("closeMoveModalBtn");
  var moveItemPreview = document.getElementById("moveItemPreview");
  var moveTargetList = document.getElementById("moveTargetList");

  var shoppingModalBackdrop = document.getElementById("shoppingModalBackdrop");
  var shoppingModalTitle = document.getElementById("shoppingModalTitle");
  var closeShoppingModalBtn = document.getElementById("closeShoppingModalBtn");
  var cancelShoppingBtn = document.getElementById("cancelShoppingBtn");
  var shoppingForm = document.getElementById("shoppingForm");
  var shoppingNameInput = document.getElementById("shoppingNameInput");
  var shoppingStoreInput = document.getElementById("shoppingStoreInput");
  var shoppingCurrencySelect = document.getElementById("shoppingCurrencySelect");
  var shoppingBudgetInput = document.getElementById("shoppingBudgetInput");
  var shoppingBoughtCheckbox = document.getElementById("shoppingBoughtCheckbox");
  var shoppingActualGroup = document.getElementById("shoppingActualGroup");
  var shoppingActualCurrencyTag = document.getElementById("shoppingActualCurrencyTag");
  var shoppingActualInput = document.getElementById("shoppingActualInput");
  var shoppingPhotoInput = document.getElementById("shoppingPhotoInput");
  var pickShoppingPhotoBtn = document.getElementById("pickShoppingPhotoBtn");
  var removeShoppingPhotoBtn = document.getElementById("removeShoppingPhotoBtn");
  var shoppingPhotoStatus = document.getElementById("shoppingPhotoStatus");
  var shoppingPhotoPreviewBox = document.getElementById("shoppingPhotoPreviewBox");
  var shoppingPhotoPreviewImg = document.getElementById("shoppingPhotoPreviewImg");
  var shoppingFormError = document.getElementById("shoppingFormError");
  var saveShoppingBtn = document.getElementById("saveShoppingBtn");

  var photoViewerBackdrop = document.getElementById("photoViewerBackdrop");
  var closePhotoViewerBtn = document.getElementById("closePhotoViewerBtn");
  var photoViewerImg = document.getElementById("photoViewerImg");
  var photoViewerCaption = document.getElementById("photoViewerCaption");

  var packingModalBackdrop = document.getElementById("packingModalBackdrop");
  var packingModalTitle = document.getElementById("packingModalTitle");
  var closePackingModalBtn = document.getElementById("closePackingModalBtn");
  var cancelPackingBtn = document.getElementById("cancelPackingBtn");
  var packingForm = document.getElementById("packingForm");
  var packingGroupSelect = document.getElementById("packingGroupSelect");
  var packingNameInput = document.getElementById("packingNameInput");
  var packingFormError = document.getElementById("packingFormError");
  var savePackingBtn = document.getElementById("savePackingBtn");

  var packingGroupModalBackdrop = document.getElementById("packingGroupModalBackdrop");
  var packingGroupModalTitle = document.getElementById("packingGroupModalTitle");
  var closePackingGroupModalBtn = document.getElementById("closePackingGroupModalBtn");
  var cancelPackingGroupBtn = document.getElementById("cancelPackingGroupBtn");
  var packingGroupForm = document.getElementById("packingGroupForm");
  var packingGroupNameInput = document.getElementById("packingGroupNameInput");
  var packingGroupFormError = document.getElementById("packingGroupFormError");
  var savePackingGroupBtn = document.getElementById("savePackingGroupBtn");

  var confirmModalBackdrop = document.getElementById("confirmModalBackdrop");
  var confirmModalBadge = document.getElementById("confirmModalBadge");
  var confirmModalTitle = document.getElementById("confirmModalTitle");
  var confirmModalDesc = document.getElementById("confirmModalDesc");
  var cancelConfirmBtn = document.getElementById("cancelConfirmBtn");
  var acceptConfirmBtn = document.getElementById("acceptConfirmBtn");

  var backupModalBackdrop = document.getElementById("backupModalBackdrop");
  var closeBackupModalBtn = document.getElementById("closeBackupModalBtn");
  var backupCurrentStats = document.getElementById("backupCurrentStats");
  var backupFileInput = document.getElementById("backupFileInput");
  var exportAllBackupBtn = document.getElementById("exportAllBackupBtn");
  var importAllBackupBtn = document.getElementById("importAllBackupBtn");
  var importSingleBackupBtn = document.getElementById("importSingleBackupBtn");
  var backupModalFeedback = document.getElementById("backupModalFeedback");

  var restoreChoiceModalBackdrop = document.getElementById("restoreChoiceModalBackdrop");
  var closeRestoreChoiceBtn = document.getElementById("closeRestoreChoiceBtn");
  var cancelRestoreChoiceBtn = document.getElementById("cancelRestoreChoiceBtn");
  var restoreChoiceSummary = document.getElementById("restoreChoiceSummary");
  var restoreMergeBtn = document.getElementById("restoreMergeBtn");
  var restoreReplaceBtn = document.getElementById("restoreReplaceBtn");

  var shareItineraryModalBackdrop = document.getElementById("shareItineraryModalBackdrop");
  var closeShareItineraryBtn = document.getElementById("closeShareItineraryBtn");
  var shareItineraryTripInfo = document.getElementById("shareItineraryTripInfo");
  var exportSharePdfBtn = document.getElementById("exportSharePdfBtn");
  var exportShareTxtBtn = document.getElementById("exportShareTxtBtn");
  var shareItineraryFeedback = document.getElementById("shareItineraryFeedback");

  var iconGuideModalBackdrop = document.getElementById("iconGuideModalBackdrop");
  var closeIconGuideBtn = document.getElementById("closeIconGuideBtn");
  var iconOptionCards = document.querySelectorAll("[data-icon-id]");
  var iconChoiceStatus = document.getElementById("iconChoiceStatus");
  var appFaviconLink = document.getElementById("appFaviconLink");
  var appleTouchIconLink = document.getElementById("appleTouchIconLink");

  /* =========================================================
     日期與狀態計算
     ========================================================= */
  function parseLocalDate(dateStr) {
    var parts = String(dateStr).split("-");
    if (parts.length !== 3) return null;
    var year = Number(parts[0]);
    var month = Number(parts[1]);
    var day = Number(parts[2]);
    if (!year || !month || !day) return null;
    return new Date(year, month - 1, day);
  }

  function getTodayLocal() {
    var now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), now.getDate());
  }

  function formatDateInputValue(dateObj) {
    var y = dateObj.getFullYear();
    var m = String(dateObj.getMonth() + 1).padStart(2, "0");
    var d = String(dateObj.getDate()).padStart(2, "0");
    return y + "-" + m + "-" + d;
  }

  function formatDisplayDate(dateStr) {
    var dateObj = parseLocalDate(dateStr);
    if (!dateObj) return dateStr;
    var y = dateObj.getFullYear();
    var m = String(dateObj.getMonth() + 1).padStart(2, "0");
    var d = String(dateObj.getDate()).padStart(2, "0");
    var weekday = WEEKDAY_NAMES[dateObj.getDay()];
    return y + "/" + m + "/" + d + "（" + weekday + "）";
  }

  function getDayDateLabel(startDateStr, dayIndex) {
    var startObj = parseLocalDate(startDateStr);
    if (!startObj) return "";
    var target = new Date(startObj.getFullYear(), startObj.getMonth(), startObj.getDate() + dayIndex);
    var m = String(target.getMonth() + 1).padStart(2, "0");
    var d = String(target.getDate()).padStart(2, "0");
    var weekday = WEEKDAY_NAMES[target.getDay()];
    return m + "/" + d + "（" + weekday + "）";
  }

  function getTripStatus(trip, todayLocal) {
    var start = parseLocalDate(trip.startDate);
    var end = parseLocalDate(trip.endDate);

    if (!start || !end) {
      return { type: "upcoming", label: "日期未定", sortGroup: 1 };
    }

    if (todayLocal.getTime() < start.getTime()) {
      var diffDays = Math.round((start.getTime() - todayLocal.getTime()) / MS_PER_DAY);
      return {
        type: "upcoming",
        label: "倒數 " + diffDays + " 天",
        sortGroup: 1
      };
    }

    if (todayLocal.getTime() <= end.getTime()) {
      return {
        type: "ongoing",
        label: "進行中",
        sortGroup: 0
      };
    }

    return {
      type: "ended",
      label: "已結束",
      sortGroup: 2
    };
  }

  function sortTrips(trips) {
    var todayLocal = getTodayLocal();

    return trips
      .map(function (trip) {
        return {
          trip: trip,
          status: getTripStatus(trip, todayLocal)
        };
      })
      .sort(function (a, b) {
        if (a.status.sortGroup !== b.status.sortGroup) {
          return a.status.sortGroup - b.status.sortGroup;
        }
        if (a.status.sortGroup < 2) {
          if (a.trip.startDate !== b.trip.startDate) {
            return a.trip.startDate.localeCompare(b.trip.startDate);
          }
          return a.trip.endDate.localeCompare(b.trip.endDate);
        }
        if (a.trip.endDate !== b.trip.endDate) {
          return b.trip.endDate.localeCompare(a.trip.endDate);
        }
        return b.trip.startDate.localeCompare(a.trip.startDate);
      });
  }

  function getActiveTrip() {
    if (!state.activeTripId) return null;
    return state.trips.find(function (t) { return t.id === state.activeTripId; }) || null;
  }

  /* =========================================================
     提示訊息與視圖切換
     ========================================================= */
  function showStorageNotice(message) {
    if (!message) {
      storageNoticeEl.hidden = true;
      storageNoticeEl.textContent = "";
      return;
    }
    storageNoticeEl.textContent = message;
    storageNoticeEl.hidden = false;
  }

  function showOverviewInfoNotice(message) {
    if (!message) {
      overviewInfoNoticeEl.hidden = true;
      overviewInfoNoticeEl.textContent = "";
      return;
    }
    overviewInfoNoticeEl.textContent = message;
    overviewInfoNoticeEl.hidden = false;
  }

  function showDetailNotice(message) {
    if (!message) {
      detailNoticeEl.hidden = true;
      detailNoticeEl.textContent = "";
      return;
    }
    detailNoticeEl.textContent = message;
    detailNoticeEl.hidden = false;
  }

  function openTripDetail(tripId) {
    var trip = state.trips.find(function (t) { return t.id === tripId; });
    if (!trip) return;

    state.currentView = "detail";
    state.activeTripId = trip.id;
    state.activeTab = "itinerary";
    showDetailNotice("");

    overviewView.hidden = true;
    tripDetailView.hidden = false;
    renderTripDetail();
    window.scrollTo({ top: 0, behavior: "auto" });
  }

  function backToOverview() {
    state.currentView = "overview";
    state.activeTripId = null;
    showDetailNotice("");

    tripDetailView.hidden = true;
    overviewView.hidden = false;
    renderTrips();
    window.scrollTo({ top: 0, behavior: "auto" });
  }

  /* =========================================================
     第一層「旅程總覽」渲染
     ========================================================= */
  function createTripCardElement(item) {
    var trip = item.trip;
    var status = item.status;

    var li = document.createElement("li");
    li.className = "trip-card";
    if (status.type === "ongoing") {
      li.classList.add("trip-card-ongoing");
    } else if (status.type === "ended") {
      li.classList.add("trip-card-ended");
    }

    li.addEventListener("click", function () {
      openTripDetail(trip.id);
    });

    var topRow = document.createElement("div");
    topRow.className = "trip-card-top";

    var titleEl = document.createElement("h3");
    titleEl.className = "trip-card-title";
    titleEl.textContent = trip.name;

    var badgeEl = document.createElement("span");
    badgeEl.className = "status-badge status-" + status.type;
    badgeEl.textContent = status.label;

    topRow.appendChild(titleEl);
    topRow.appendChild(badgeEl);
    li.appendChild(topRow);

    var datesEl = document.createElement("p");
    datesEl.className = "trip-card-dates";
    datesEl.textContent =
      formatDisplayDate(trip.startDate) + " ～ " + formatDisplayDate(trip.endDate);
    li.appendChild(datesEl);

    if (trip.destination || trip.note) {
      var metaBox = document.createElement("div");
      metaBox.className = "trip-card-meta";

      if (trip.destination) {
        var destLine = document.createElement("p");
        destLine.className = "trip-meta-line";

        var destLabel = document.createElement("span");
        destLabel.className = "trip-meta-label";
        destLabel.textContent = "目的地";

        var destValue = document.createElement("span");
        destValue.className = "trip-meta-value";
        destValue.textContent = trip.destination;

        destLine.appendChild(destLabel);
        destLine.appendChild(destValue);
        metaBox.appendChild(destLine);
      }

      if (trip.note) {
        var noteLine = document.createElement("p");
        noteLine.className = "trip-meta-line";

        var noteLabel = document.createElement("span");
        noteLabel.className = "trip-meta-label";
        noteLabel.textContent = "備註";

        var noteValue = document.createElement("span");
        noteValue.className = "trip-meta-value";
        noteValue.textContent = trip.note;

        noteLine.appendChild(noteLabel);
        noteLine.appendChild(noteValue);
        metaBox.appendChild(noteLine);
      }

      li.appendChild(metaBox);
    }

    var actionsRow = document.createElement("div");
    actionsRow.className = "trip-card-actions";

    var enterHint = document.createElement("span");
    enterHint.className = "trip-enter-hint";
    enterHint.textContent = "點卡片查看行程 →";

    var btnGroup = document.createElement("div");
    btnGroup.className = "trip-action-group";

    var exportBtn = document.createElement("button");
    exportBtn.type = "button";
    exportBtn.className = "card-action-btn";
    exportBtn.textContent = "匯出";
    exportBtn.setAttribute("aria-label", "匯出備份：" + trip.name);
    exportBtn.addEventListener("click", function (event) {
      event.stopPropagation();
      handleExportSingleTrip(trip.id);
    });

    var editBtn = document.createElement("button");
    editBtn.type = "button";
    editBtn.className = "card-action-btn";
    editBtn.textContent = "編輯";
    editBtn.setAttribute("aria-label", "編輯旅程：" + trip.name);
    editBtn.addEventListener("click", function (event) {
      event.stopPropagation();
      openEditTripModal(trip.id);
    });

    var deleteBtn = document.createElement("button");
    deleteBtn.type = "button";
    deleteBtn.className = "card-action-btn card-action-btn-delete";
    deleteBtn.textContent = "刪除";
    deleteBtn.setAttribute("aria-label", "刪除旅程：" + trip.name);
    deleteBtn.addEventListener("click", function (event) {
      event.stopPropagation();
      requestDeleteTrip(trip.id);
    });

    btnGroup.appendChild(exportBtn);
    btnGroup.appendChild(editBtn);
    btnGroup.appendChild(deleteBtn);
    actionsRow.appendChild(enterHint);
    actionsRow.appendChild(btnGroup);
    li.appendChild(actionsRow);

    return li;
  }

  function renderTrips() {
    var sorted = sortTrips(state.trips);
    var activeItems = sorted.filter(function (item) {
      return item.status.type !== "ended";
    });
    var endedItems = sorted.filter(function (item) {
      return item.status.type === "ended";
    });

    activeTripListEl.innerHTML = "";
    endedTripListEl.innerHTML = "";

    if (sorted.length === 0) {
      tripSummaryMetaEl.textContent = "尚無旅程";
      activeTripsSection.hidden = true;
      endedTripsSection.hidden = true;
      emptyStateEl.hidden = false;
      return;
    }

    emptyStateEl.hidden = true;
    tripSummaryMetaEl.textContent = "共 " + sorted.length + " 趟旅程";

    if (activeItems.length > 0) {
      activeTripsSection.hidden = false;
      activeCountEl.textContent = activeItems.length + " 趟";
      activeItems.forEach(function (item) {
        activeTripListEl.appendChild(createTripCardElement(item));
      });
    } else {
      activeTripsSection.hidden = true;
    }

    if (endedItems.length > 0) {
      endedTripsSection.hidden = false;
      endedCountEl.textContent = endedItems.length + " 趟";
      endedItems.forEach(function (item) {
        endedTripListEl.appendChild(createTripCardElement(item));
      });
    } else {
      endedTripsSection.hidden = true;
    }
  }

  /* =========================================================
     第二層「單趟旅程內部」與「行程」分頁渲染
     ========================================================= */
  function createDragHandle(labelText, onPointerDown) {
    var handle = document.createElement("button");
    handle.type = "button";
    handle.className = "drag-handle";
    handle.setAttribute("aria-label", labelText);
    var dots = document.createElement("span");
    dots.className = "drag-dots";
    dots.setAttribute("aria-hidden", "true");
    dots.textContent = "⋮⋮";
    handle.appendChild(dots);
    handle.addEventListener("pointerdown", onPointerDown);
    return handle;
  }

  function createActionIconSvg(type) {
    var svgNS = "http://www.w3.org/2000/svg";
    var svg = document.createElementNS(svgNS, "svg");
    svg.setAttribute("class", "item-icon-svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("fill", "none");
    svg.setAttribute("stroke", "currentColor");
    svg.setAttribute("stroke-width", "1.9");
    svg.setAttribute("stroke-linecap", "round");
    svg.setAttribute("stroke-linejoin", "round");
    svg.setAttribute("aria-hidden", "true");

    var path = document.createElementNS(svgNS, "path");
    if (type === "move") {
      path.setAttribute("d", "M7 16V4m0 0L4 7m3-3 3 3M17 8v12m0 0 3-3m-3 3-3-3");
    } else if (type === "edit") {
      path.setAttribute("d", "M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z");
    } else {
      path.setAttribute("d", "M3 6h18M8 6V4h8v2m-9 0 1 14h8l1-14M10 11v5m4-5v5");
    }
    svg.appendChild(path);
    return svg;
  }

  function createItineraryItemElement(item, containerId) {
    var li = document.createElement("li");
    li.className = "itinerary-item";
    li.setAttribute("data-item-id", item.id);
    li.setAttribute("data-container-id", containerId);

    var handle = createDragHandle(
      "按住拖曳調整「" + item.location + "」的順序",
      function (event) {
        startPointerDrag(event, {
          mode: "itinerary",
          item: item,
          itemEl: li,
          fromContainerId: containerId
        });
      }
    );

    var body = document.createElement("div");
    body.className = "itinerary-item-body";

    var headRow = document.createElement("div");
    headRow.className = "itinerary-item-head";

    var topLine = document.createElement("div");
    topLine.className = "itinerary-item-top";

    var timeTag = document.createElement("span");
    if (item.time) {
      timeTag.className = "item-time-tag";
      timeTag.textContent = item.time;
    } else {
      timeTag.className = "item-time-tag item-time-unset";
      timeTag.textContent = "未定時間";
    }

    var locSpan = document.createElement("span");
    locSpan.className = "item-location-text";
    locSpan.textContent = item.location;

    topLine.appendChild(timeTag);
    topLine.appendChild(locSpan);

    var actionRow = document.createElement("div");
    actionRow.className = "itinerary-item-inline-actions";

    var moveBtn = document.createElement("button");
    moveBtn.type = "button";
    moveBtn.className = "item-icon-btn";
    moveBtn.title = "移動";
    moveBtn.setAttribute("aria-label", "移動行程：" + item.location);
    moveBtn.appendChild(createActionIconSvg("move"));
    moveBtn.addEventListener("click", function () {
      openMoveItemModal(item, containerId);
    });

    var editBtn = document.createElement("button");
    editBtn.type = "button";
    editBtn.className = "item-icon-btn";
    editBtn.title = "編輯";
    editBtn.setAttribute("aria-label", "編輯行程：" + item.location);
    editBtn.appendChild(createActionIconSvg("edit"));
    editBtn.addEventListener("click", function () {
      openEditItemModal(item, containerId);
    });

    var delBtn = document.createElement("button");
    delBtn.type = "button";
    delBtn.className = "item-icon-btn item-icon-btn-delete";
    delBtn.title = "刪除";
    delBtn.setAttribute("aria-label", "刪除行程：" + item.location);
    delBtn.appendChild(createActionIconSvg("delete"));
    delBtn.addEventListener("click", function () {
      requestDeleteItem(item);
    });

    actionRow.appendChild(moveBtn);
    actionRow.appendChild(editBtn);
    actionRow.appendChild(delBtn);

    headRow.appendChild(topLine);
    headRow.appendChild(actionRow);
    body.appendChild(headRow);

    if (item.note) {
      var noteP = document.createElement("p");
      noteP.className = "item-note-text";
      noteP.textContent = item.note;
      body.appendChild(noteP);
    }

    li.appendChild(handle);
    li.appendChild(body);
    return li;
  }

  function renderItineraryListInto(listEl, items, containerId, emptyText) {
    listEl.innerHTML = "";
    if (!items || items.length === 0) {
      var emptySlot = document.createElement("li");
      emptySlot.className = "itinerary-empty-slot";
      emptySlot.textContent = emptyText;
      listEl.appendChild(emptySlot);
      return;
    }

    items.forEach(function (item) {
      listEl.appendChild(createItineraryItemElement(item, containerId));
    });
  }

  function renderItineraryTab(trip) {
    renderItineraryListInto(
      unscheduledListEl,
      trip.unscheduled,
      "unscheduled",
      "目前沒有待排行程，可按右上角「＋ 新增」或從各天移回這裡"
    );

    daysContainerEl.innerHTML = "";
    var totalDays = trip.days.length;

    trip.days.forEach(function (day, index) {
      var section = document.createElement("section");
      section.className = "itinerary-block";
      section.setAttribute("data-day-id", day.id);

      var header = document.createElement("div");
      header.className = "block-header";

      var titleWrap = document.createElement("div");
      titleWrap.className = "block-title-wrap";

      if (totalDays > 1) {
        var dayHandle = createDragHandle(
          "按住拖曳調整「Day " + (index + 1) + "」的日期順序",
          function (event) {
            startPointerDrag(event, {
              mode: "day",
              item: day,
              dayIndex: index,
              dayDateLabel: getDayDateLabel(trip.startDate, index),
              itemEl: section,
              fromContainerId: "days"
            });
          }
        );
        dayHandle.classList.add("day-drag-handle");
        titleWrap.appendChild(dayHandle);
      }

      var titleGroup = document.createElement("div");
      titleGroup.className = "block-title-group";

      var titleLine = document.createElement("div");
      titleLine.className = "block-title-line";

      var dayPill = document.createElement("span");
      dayPill.className = "day-label-pill";
      dayPill.textContent = "Day " + (index + 1);

      var dateText = document.createElement("span");
      dateText.className = "day-date-text";
      dateText.textContent = getDayDateLabel(trip.startDate, index);

      titleLine.appendChild(dayPill);
      titleLine.appendChild(dateText);
      titleGroup.appendChild(titleLine);
      titleWrap.appendChild(titleGroup);

      var actions = document.createElement("div");
      actions.className = "block-actions";

      var addBtn = document.createElement("button");
      addBtn.type = "button";
      addBtn.className = "btn-inline-add";
      addBtn.textContent = "＋ 新增";
      addBtn.setAttribute("aria-label", "在 Day " + (index + 1) + " 新增行程");
      addBtn.addEventListener("click", function () {
        openAddItemModal(day.id);
      });

      var deleteDayBtn = document.createElement("button");
      deleteDayBtn.type = "button";
      deleteDayBtn.className = "btn-inline-delete-day";
      deleteDayBtn.textContent = "刪除此天";
      deleteDayBtn.disabled = totalDays <= 1;
      deleteDayBtn.title = totalDays <= 1 ? "至少需要保留一天" : "刪除這一天";
      deleteDayBtn.addEventListener("click", function () {
        requestDeleteDay(day, index);
      });

      actions.appendChild(addBtn);
      actions.appendChild(deleteDayBtn);

      header.appendChild(titleWrap);
      header.appendChild(actions);
      section.appendChild(header);

      var listEl = document.createElement("ul");
      listEl.className = "itinerary-list drop-zone";
      listEl.setAttribute("data-drop-container", day.id);
      renderItineraryListInto(
        listEl,
        day.items,
        day.id,
        "這一天還沒有安排行程，可按「＋ 新增」或把待排行程拖拉進來"
      );

      section.appendChild(listEl);
      daysContainerEl.appendChild(section);
    });
  }

  /* =========================================================
     第二層「採買清單」渲染
     ========================================================= */
  var CURRENCY_ORDER = ["JPY", "TWD", "USD", "KRW", "EUR", "HKD", "THB", "GBP"];

  function formatBudgetNumber(amount) {
    return Number(amount).toLocaleString("zh-TW", { maximumFractionDigits: 2 });
  }

  function renderCurrencyTotalPills(containerEl, totalsByCurrency, emptyMessage, isActual) {
    containerEl.innerHTML = "";
    var currencyKeys = Object.keys(totalsByCurrency).sort(function (a, b) {
      var ia = CURRENCY_ORDER.indexOf(a);
      var ib = CURRENCY_ORDER.indexOf(b);
      if (ia !== -1 && ib !== -1) return ia - ib;
      if (ia !== -1) return -1;
      if (ib !== -1) return 1;
      return a.localeCompare(b);
    });

    if (currencyKeys.length === 0) {
      var emptyHint = document.createElement("span");
      emptyHint.className = "budget-empty-hint";
      emptyHint.textContent = emptyMessage;
      containerEl.appendChild(emptyHint);
      return;
    }

    currencyKeys.forEach(function (code) {
      var pill = document.createElement("span");
      pill.className = isActual ? "budget-total-pill budget-total-pill-actual" : "budget-total-pill";

      var codeSpan = document.createElement("span");
      codeSpan.className = "budget-currency-code";
      codeSpan.textContent = code;

      var amtSpan = document.createElement("span");
      amtSpan.className = "budget-currency-amount";
      amtSpan.textContent = formatBudgetNumber(totalsByCurrency[code]);

      pill.appendChild(codeSpan);
      pill.appendChild(amtSpan);
      containerEl.appendChild(pill);
    });
  }

  function renderShoppingTab(trip) {
    var list = Array.isArray(trip.shoppingList) ? trip.shoppingList : [];
    var boughtCount = list.filter(function (x) { return x.bought; }).length;
    shoppingCountLabel.textContent = "共 " + list.length + " 項・已買 " + boughtCount + " 項";

    // 依幣別加總「預估總金額」與「實際花費（已買）」
    var estimatedByCurrency = {};
    var actualByCurrency = {};

    list.forEach(function (item) {
      var code = item.currency || "JPY";
      if (typeof item.budgetAmount === "number" && isFinite(item.budgetAmount) && item.budgetAmount > 0) {
        estimatedByCurrency[code] = (estimatedByCurrency[code] || 0) + item.budgetAmount;
      }

      if (item.bought) {
        var effectiveActual = null;
        if (typeof item.actualAmount === "number" && isFinite(item.actualAmount)) {
          effectiveActual = item.actualAmount;
        } else if (typeof item.budgetAmount === "number" && isFinite(item.budgetAmount)) {
          effectiveActual = item.budgetAmount;
        }

        if (effectiveActual !== null && effectiveActual > 0) {
          actualByCurrency[code] = (actualByCurrency[code] || 0) + effectiveActual;
        }
      }
    });

    renderCurrencyTotalPills(
      shoppingBudgetTotals,
      estimatedByCurrency,
      "尚未填寫預估金額",
      false
    );

    renderCurrencyTotalPills(
      shoppingActualTotals,
      actualByCurrency,
      boughtCount === 0 ? "點選品項畫線後自動計算" : "已買品項尚未填寫金額",
      true
    );

    shoppingListEl.innerHTML = "";
    if (list.length === 0) {
      shoppingListEl.hidden = true;
      shoppingEmptyEl.hidden = false;
      return;
    }

    shoppingListEl.hidden = false;
    shoppingEmptyEl.hidden = true;

    list.forEach(function (item) {
      var li = document.createElement("li");
      li.className = "shopping-item";
      if (item.bought) li.classList.add("is-checked");
      li.setAttribute("data-item-id", item.id);
      li.addEventListener("click", function (event) {
        if (event.target.closest("button")) return;
        var res = window.NextTravelStorage.toggleShoppingBought(trip.id, item.id);
        if (!res.ok) {
          showDetailNotice(res.error || "更新狀態失敗。");
          return;
        }
        state.trips = res.trips;
        renderTripDetail();
      });

      var handle = createDragHandle(
        "按住拖曳調整「" + item.name + "」的順序",
        function (event) {
          startPointerDrag(event, {
            mode: "shopping",
            item: item,
            itemEl: li,
            fromContainerId: "shopping"
          });
        }
      );

      var main = document.createElement("div");
      main.className = "shopping-item-main";

      var headRow = document.createElement("div");
      headRow.className = "shopping-item-head";

      var title = document.createElement("h3");
      title.className = "shopping-item-title";
      title.textContent = item.name;

      var actionRow = document.createElement("div");
      actionRow.className = "itinerary-item-inline-actions";

      var editBtn = document.createElement("button");
      editBtn.type = "button";
      editBtn.className = "item-icon-btn";
      editBtn.title = "編輯";
      editBtn.setAttribute("aria-label", "編輯採買品項：" + item.name);
      editBtn.appendChild(createActionIconSvg("edit"));
      editBtn.addEventListener("click", function () {
        openEditShoppingModal(item);
      });

      var delBtn = document.createElement("button");
      delBtn.type = "button";
      delBtn.className = "item-icon-btn item-icon-btn-delete";
      delBtn.title = "刪除";
      delBtn.setAttribute("aria-label", "刪除採買品項：" + item.name);
      delBtn.appendChild(createActionIconSvg("delete"));
      delBtn.addEventListener("click", function () {
        requestDeleteShoppingItem(item);
      });

      actionRow.appendChild(editBtn);
      actionRow.appendChild(delBtn);

      headRow.appendChild(title);
      headRow.appendChild(actionRow);
      main.appendChild(headRow);

      var hasBudget = typeof item.budgetAmount === "number" && isFinite(item.budgetAmount);
      var hasCustomActual = typeof item.actualAmount === "number" && isFinite(item.actualAmount);
      var code = item.currency || "JPY";
      var hasBodyInfo = Boolean(item.store) || hasBudget || item.bought;

      if (hasBodyInfo || item.photoDataUrl) {
        var bodyRow = document.createElement("div");
        bodyRow.className = "shopping-item-body-row";

        var textCol = document.createElement("div");
        textCol.className = "shopping-item-text";

        if (item.store) {
          var storeP = document.createElement("p");
          storeP.className = "shopping-item-store";
          storeP.textContent = "購買地點：" + item.store;
          textCol.appendChild(storeP);
        }

        if (hasBudget || item.bought) {
          var feeRow = document.createElement("div");
          feeRow.className = "shopping-fee-row";

          if (item.bought) {
            var actualBtn = document.createElement("button");
            actualBtn.type = "button";
            if (hasCustomActual) {
              actualBtn.className = "shopping-actual-btn";
              actualBtn.textContent = "實際 " + code + " " + formatBudgetNumber(item.actualAmount);
            } else if (hasBudget) {
              actualBtn.className = "shopping-actual-btn";
              actualBtn.textContent = "實際 " + code + " " + formatBudgetNumber(item.budgetAmount) + "（點此修改）";
            } else {
              actualBtn.className = "shopping-actual-btn shopping-actual-btn-empty";
              actualBtn.textContent = "＋ 填寫實際花費";
            }
            actualBtn.addEventListener("click", function () {
              openEditShoppingModal(item, true);
            });
            feeRow.appendChild(actualBtn);
          }

          if (hasBudget) {
            var budgetBadge = document.createElement("span");
            budgetBadge.className = "shopping-budget-badge";
            budgetBadge.textContent = "預估 " + code + " " + formatBudgetNumber(item.budgetAmount);
            feeRow.appendChild(budgetBadge);
          }

          textCol.appendChild(feeRow);
        }

        bodyRow.appendChild(textCol);

        if (item.photoDataUrl) {
          var thumbBtn = document.createElement("button");
          thumbBtn.type = "button";
          thumbBtn.className = "shopping-thumb-btn";
          thumbBtn.setAttribute("aria-label", "放大查看「" + item.name + "」的照片");

          var thumbImg = document.createElement("img");
          thumbImg.className = "shopping-thumb-img";
          thumbImg.src = item.photoDataUrl;
          thumbImg.alt = item.name;

          thumbBtn.appendChild(thumbImg);
          thumbBtn.addEventListener("click", function () {
            openPhotoViewer(item.photoDataUrl, item.name);
          });
          bodyRow.appendChild(thumbBtn);
        }

        main.appendChild(bodyRow);
      }

      li.appendChild(handle);
      li.appendChild(main);
      shoppingListEl.appendChild(li);
    });
  }

  /* =========================================================
     第二層「準備物品」渲染（依行李分類）
     ========================================================= */
  function renderPackingTab(trip) {
    var groups = Array.isArray(trip.packingGroups) ? trip.packingGroups : [];
    var totalCount = 0;
    var packedCount = 0;

    groups.forEach(function (group) {
      var items = Array.isArray(group.items) ? group.items : [];
      totalCount += items.length;
      items.forEach(function (item) {
        if (item.packed) packedCount += 1;
      });
    });

    packingProgressText.textContent = "已準備 " + packedCount + " / " + totalCount + " 項";

    packingGroupsContainer.innerHTML = "";
    if (groups.length === 0) {
      packingGroupsContainer.hidden = true;
      packingEmptyEl.hidden = false;
      return;
    }

    packingGroupsContainer.hidden = false;
    packingEmptyEl.hidden = true;

    groups.forEach(function (group) {
      var items = Array.isArray(group.items) ? group.items : [];
      var groupPacked = items.filter(function (x) { return x.packed; }).length;

      var section = document.createElement("section");
      section.className = "itinerary-block packing-group-block";
      section.setAttribute("data-packing-group-section", group.id);

      var header = document.createElement("div");
      header.className = "block-header";

      var titleGroup = document.createElement("div");
      titleGroup.className = "block-title-group";

      var titleLine = document.createElement("div");
      titleLine.className = "block-title-line";

      var groupTitle = document.createElement("h2");
      groupTitle.className = "packing-group-title";
      groupTitle.textContent = group.name;

      var countBadge = document.createElement("span");
      countBadge.className = "block-subbadge";
      countBadge.textContent = groupPacked + " / " + items.length + " 項";

      titleLine.appendChild(groupTitle);
      titleLine.appendChild(countBadge);
      titleGroup.appendChild(titleLine);

      var actions = document.createElement("div");
      actions.className = "packing-group-actions";

      var addBtn = document.createElement("button");
      addBtn.type = "button";
      addBtn.className = "btn-inline-add";
      addBtn.textContent = "＋ 新增";
      addBtn.setAttribute("aria-label", "在「" + group.name + "」新增物品");
      addBtn.addEventListener("click", function () {
        openAddPackingModal(group.id);
      });

      var editGroupBtn = document.createElement("button");
      editGroupBtn.type = "button";
      editGroupBtn.className = "item-icon-btn";
      editGroupBtn.title = "編輯分類";
      editGroupBtn.setAttribute("aria-label", "編輯行李分類：" + group.name);
      editGroupBtn.appendChild(createActionIconSvg("edit"));
      editGroupBtn.addEventListener("click", function () {
        openEditPackingGroupModal(group);
      });

      var delGroupBtn = document.createElement("button");
      delGroupBtn.type = "button";
      delGroupBtn.className = "item-icon-btn item-icon-btn-delete";
      delGroupBtn.title = "刪除分類";
      delGroupBtn.setAttribute("aria-label", "刪除行李分類：" + group.name);
      delGroupBtn.appendChild(createActionIconSvg("delete"));
      delGroupBtn.addEventListener("click", function () {
        requestDeletePackingGroup(group);
      });

      actions.appendChild(addBtn);
      actions.appendChild(editGroupBtn);
      actions.appendChild(delGroupBtn);

      header.appendChild(titleGroup);
      header.appendChild(actions);
      section.appendChild(header);

      var listEl = document.createElement("ul");
      listEl.className = "packing-list drop-zone";
      listEl.setAttribute("data-packing-group", group.id);

      if (items.length === 0) {
        var emptySlot = document.createElement("li");
        emptySlot.className = "itinerary-empty-slot";
        emptySlot.textContent = "這個分類還沒有物品，可按「＋ 新增」或把其他行李的物品拖曳進來";
        listEl.appendChild(emptySlot);
      } else {
        items.forEach(function (item) {
          var li = document.createElement("li");
          li.className = "packing-item";
          if (item.packed) li.classList.add("is-checked");
          li.setAttribute("data-item-id", item.id);
          li.addEventListener("click", function (event) {
            if (event.target.closest("button")) return;
            var res = window.NextTravelStorage.togglePackingPacked(trip.id, item.id);
            if (!res.ok) {
              showDetailNotice(res.error || "更新狀態失敗。");
              return;
            }
            state.trips = res.trips;
            renderTripDetail();
          });

          var handle = createDragHandle(
            "按住拖曳調整「" + item.name + "」的順序或移動到其他行李",
            function (event) {
              startPointerDrag(event, {
                mode: "packing",
                item: item,
                itemEl: li,
                fromContainerId: group.id
              });
            }
          );

          var nameSpan = document.createElement("span");
          nameSpan.className = "packing-item-name";
          nameSpan.textContent = item.name;

          var itemActions = document.createElement("div");
          itemActions.className = "packing-item-actions";

          var editBtn = document.createElement("button");
          editBtn.type = "button";
          editBtn.className = "item-icon-btn";
          editBtn.title = "編輯";
          editBtn.setAttribute("aria-label", "編輯物品：" + item.name);
          editBtn.appendChild(createActionIconSvg("edit"));
          editBtn.addEventListener("click", function () {
            openEditPackingModal(item, group.id);
          });

          var delBtn = document.createElement("button");
          delBtn.type = "button";
          delBtn.className = "item-icon-btn item-icon-btn-delete";
          delBtn.title = "刪除";
          delBtn.setAttribute("aria-label", "刪除物品：" + item.name);
          delBtn.appendChild(createActionIconSvg("delete"));
          delBtn.addEventListener("click", function () {
            requestDeletePackingItem(item);
          });

          itemActions.appendChild(editBtn);
          itemActions.appendChild(delBtn);

          li.appendChild(handle);
          li.appendChild(nameSpan);
          li.appendChild(itemActions);
          listEl.appendChild(li);
        });
      }

      section.appendChild(listEl);
      packingGroupsContainer.appendChild(section);
    });
  }

  function switchDetailTab(tabName) {
    state.activeTab = tabName;

    detailTabBtns.forEach(function (btn) {
      var isTarget = btn.getAttribute("data-tab") === tabName;
      btn.classList.toggle("is-active", isTarget);
      btn.setAttribute("aria-selected", isTarget ? "true" : "false");
    });

    tabPanelItinerary.hidden = tabName !== "itinerary";
    tabPanelShopping.hidden = tabName !== "shopping";
    tabPanelPacking.hidden = tabName !== "packing";

    detailBottomBar.hidden = false;
    if (tabName === "itinerary") {
      detailBottomBtnLabel.textContent = "新增行程";
    } else if (tabName === "shopping") {
      detailBottomBtnLabel.textContent = "新增採買品項";
    } else {
      detailBottomBtnLabel.textContent = "新增準備物品";
    }
  }

  function renderTripDetail() {
    var trip = getActiveTrip();
    if (!trip) {
      backToOverview();
      return;
    }

    var status = getTripStatus(trip, getTodayLocal());
    detailStatusBadge.className = "status-badge status-" + status.type;
    detailStatusBadge.textContent = status.label;

    detailTripTitle.textContent = trip.name;
    detailTripDates.textContent =
      formatDisplayDate(trip.startDate) + " ～ " + formatDisplayDate(trip.endDate);

    switchDetailTab(state.activeTab);
    renderItineraryTab(trip);
    renderShoppingTab(trip);
    renderPackingTab(trip);
  }

  /* =========================================================
     觸控與滑鼠友善的拖曳排序（Pointer Events：支援整天／行程／採買／準備物品）
     ========================================================= */
  var dragState = null;

  function startPointerDrag(event, options) {
    if (event.button && event.button !== 0) return;

    event.preventDefault();
    var rect = options.itemEl.getBoundingClientRect();

    dragState = {
      mode: options.mode,
      item: options.item,
      dayIndex: typeof options.dayIndex === "number" ? options.dayIndex : 0,
      dayDateLabel: options.dayDateLabel || "",
      itemEl: options.itemEl,
      fromContainerId: options.fromContainerId,
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      offsetX: event.clientX - rect.left,
      offsetY: options.mode === "day" ? Math.min(event.clientY - rect.top, 34) : event.clientY - rect.top,
      cardWidth: rect.width,
      active: false,
      ghostEl: null,
      indicatorEl: null,
      targetContainerId: options.fromContainerId,
      targetIndex: 0
    };

    document.addEventListener("pointermove", handlePointerMove);
    document.addEventListener("pointerup", handlePointerUp);
    document.addEventListener("pointercancel", handlePointerCancel);
  }

  function createDayDragGhost(day, dayIndex, dayDateLabel) {
    var ghost = document.createElement("div");
    ghost.className = "itinerary-block drag-ghost drag-ghost-day";

    var titleLine = document.createElement("div");
    titleLine.className = "block-title-line";

    var dayPill = document.createElement("span");
    dayPill.className = "day-label-pill";
    dayPill.textContent = "Day " + (dayIndex + 1);

    var dateText = document.createElement("span");
    dateText.className = "day-date-text";
    dateText.textContent = dayDateLabel;

    titleLine.appendChild(dayPill);
    titleLine.appendChild(dateText);

    var countBadge = document.createElement("span");
    countBadge.className = "drag-ghost-day-count";
    var itemCount = Array.isArray(day.items) ? day.items.length : 0;
    countBadge.textContent = itemCount > 0 ? "共 " + itemCount + " 筆行程" : "尚未排行程";

    ghost.appendChild(titleLine);
    ghost.appendChild(countBadge);
    return ghost;
  }

  function activateDragVisuals(clientX, clientY) {
    dragState.active = true;

    var ghost = dragState.mode === "day"
      ? createDayDragGhost(dragState.item, dragState.dayIndex, dragState.dayDateLabel)
      : dragState.itemEl.cloneNode(true);
    if (dragState.mode !== "day") {
      ghost.classList.add("drag-ghost");
    }
    ghost.style.width = dragState.cardWidth + "px";
    ghost.style.left = (clientX - dragState.offsetX) + "px";
    ghost.style.top = (clientY - dragState.offsetY) + "px";
    document.body.appendChild(ghost);

    var indicator = document.createElement("div");
    indicator.className = dragState.mode === "day"
      ? "drop-indicator drop-indicator-day"
      : "drop-indicator";

    dragState.ghostEl = ghost;
    dragState.indicatorEl = indicator;
    dragState.itemEl.classList.add("is-drag-source");
  }

  function updateDropTarget(clientX, clientY) {
    if (dragState.mode === "day") {
      var dRect = daysContainerEl.getBoundingClientRect();
      var insideDays =
        clientX >= dRect.left - 24 &&
        clientX <= dRect.right + 24 &&
        clientY >= dRect.top - 24 &&
        clientY <= dRect.bottom + 24;

      if (!insideDays) {
        if (dragState.indicatorEl.parentNode) {
          dragState.indicatorEl.parentNode.removeChild(dragState.indicatorEl);
        }
        dragState.targetContainerId = null;
        return;
      }

      dragState.targetContainerId = "days";
      var dayBlocks = Array.prototype.slice.call(
        daysContainerEl.querySelectorAll("[data-day-id]")
      );
      var insertBeforeDay = null;
      var dayLogicalIndex = 0;

      for (var d = 0; d < dayBlocks.length; d++) {
        var block = dayBlocks[d];
        var bRect = block.getBoundingClientRect();
        var bMidY = bRect.top + bRect.height / 2;

        if (clientY < bMidY) {
          insertBeforeDay = block;
          break;
        }
        dayLogicalIndex += 1;
      }

      dragState.targetIndex = dayLogicalIndex;
      if (insertBeforeDay) {
        daysContainerEl.insertBefore(dragState.indicatorEl, insertBeforeDay);
      } else {
        daysContainerEl.appendChild(dragState.indicatorEl);
      }
      return;
    }

    var zones;
    var cardSelector;

    if (dragState.mode === "itinerary") {
      zones = document.querySelectorAll("[data-drop-container]");
      cardSelector = ".itinerary-item";
    } else if (dragState.mode === "shopping") {
      zones = document.querySelectorAll('[data-drop-mode="shopping"]');
      cardSelector = ".shopping-item";
    } else {
      zones = document.querySelectorAll("[data-packing-group]");
      cardSelector = ".packing-item";
    }

    var matchedZone = null;

    for (var i = 0; i < zones.length; i++) {
      var zRect = zones[i].getBoundingClientRect();
      if (
        clientX >= zRect.left - 12 &&
        clientX <= zRect.right + 12 &&
        clientY >= zRect.top - 16 &&
        clientY <= zRect.bottom + 16
      ) {
        matchedZone = zones[i];
        break;
      }
    }

    zones.forEach(function (z) {
      z.classList.toggle("is-drop-target", z === matchedZone);
    });

    if (!matchedZone) {
      if (dragState.indicatorEl.parentNode) {
        dragState.indicatorEl.parentNode.removeChild(dragState.indicatorEl);
      }
      dragState.targetContainerId = null;
      return;
    }

    if (dragState.mode === "itinerary") {
      dragState.targetContainerId = matchedZone.getAttribute("data-drop-container");
    } else if (dragState.mode === "packing") {
      dragState.targetContainerId = matchedZone.getAttribute("data-packing-group");
    } else {
      dragState.targetContainerId = dragState.mode;
    }

    var cards = Array.prototype.slice.call(
      matchedZone.querySelectorAll(cardSelector)
    );

    var insertBeforeNode = null;
    var logicalIndex = 0;

    for (var c = 0; c < cards.length; c++) {
      var card = cards[c];
      var cRect = card.getBoundingClientRect();
      var midY = cRect.top + cRect.height / 2;

      if (clientY < midY) {
        insertBeforeNode = card;
        break;
      }
      logicalIndex += 1;
    }

    dragState.targetIndex = logicalIndex;

    if (insertBeforeNode) {
      matchedZone.insertBefore(dragState.indicatorEl, insertBeforeNode);
    } else {
      matchedZone.appendChild(dragState.indicatorEl);
    }
  }

  function handlePointerMove(event) {
    if (!dragState || event.pointerId !== dragState.pointerId) return;

    var dx = event.clientX - dragState.startX;
    var dy = event.clientY - dragState.startY;

    if (!dragState.active) {
      if (Math.hypot(dx, dy) < 5) return;
      activateDragVisuals(event.clientX, event.clientY);
    }

    event.preventDefault();
    dragState.ghostEl.style.left = (event.clientX - dragState.offsetX) + "px";
    dragState.ghostEl.style.top = (event.clientY - dragState.offsetY) + "px";

    if (event.clientY < 110) {
      window.scrollBy(0, -10);
    } else if (event.clientY > window.innerHeight - 110) {
      window.scrollBy(0, 10);
    }

    updateDropTarget(event.clientX, event.clientY);
  }

  function cleanupDrag() {
    document.removeEventListener("pointermove", handlePointerMove);
    document.removeEventListener("pointerup", handlePointerUp);
    document.removeEventListener("pointercancel", handlePointerCancel);

    if (!dragState) return;

    if (dragState.ghostEl && dragState.ghostEl.parentNode) {
      dragState.ghostEl.parentNode.removeChild(dragState.ghostEl);
    }
    if (dragState.indicatorEl && dragState.indicatorEl.parentNode) {
      dragState.indicatorEl.parentNode.removeChild(dragState.indicatorEl);
    }
    if (dragState.itemEl) {
      dragState.itemEl.classList.remove("is-drag-source");
    }

    document.querySelectorAll(".drop-zone").forEach(function (z) {
      z.classList.remove("is-drop-target");
    });

    dragState = null;
  }

  function handlePointerUp(event) {
    if (!dragState || event.pointerId !== dragState.pointerId) return;

    var wasActive = dragState.active;
    var mode = dragState.mode;
    var fromContainerId = dragState.fromContainerId;
    var targetContainerId = dragState.targetContainerId;
    var targetIndex = dragState.targetIndex;
    var itemId = dragState.item.id;

    cleanupDrag();

    if (!wasActive || !targetContainerId || !state.activeTripId) return;

    var result;
    if (mode === "day") {
      result = window.NextTravelStorage.reorderDay(
        state.activeTripId,
        itemId,
        targetIndex
      );
    } else if (mode === "itinerary") {
      result = window.NextTravelStorage.moveItineraryItem(state.activeTripId, {
        itemId: itemId,
        fromContainerId: fromContainerId,
        toContainerId: targetContainerId,
        toIndex: targetIndex
      });
    } else if (mode === "shopping") {
      result = window.NextTravelStorage.reorderShoppingItem(
        state.activeTripId,
        itemId,
        targetIndex
      );
    } else {
      result = window.NextTravelStorage.movePackingItem(state.activeTripId, {
        itemId: itemId,
        fromGroupId: fromContainerId,
        toGroupId: targetContainerId,
        toIndex: targetIndex
      });
    }

    if (!result.ok) {
      showDetailNotice(result.error || "調整順序失敗，請再試一次。");
      return;
    }

    state.trips = result.trips;
    renderTripDetail();
  }

  function handlePointerCancel() {
    cleanupDrag();
  }

  /* =========================================================
     第一層：新增／編輯旅程視窗
     ========================================================= */
  function showTripFormError(message) {
    if (!message) {
      tripFormError.hidden = true;
      tripFormError.textContent = "";
      return;
    }
    tripFormError.textContent = message;
    tripFormError.hidden = false;
  }

  function openAddTripModal() {
    state.editingTripId = null;
    tripModalTitle.textContent = "新增旅程";
    saveTripBtn.textContent = "儲存旅程";

    var todayStr = formatDateInputValue(getTodayLocal());
    tripIdInput.value = "";
    tripNameInput.value = "";
    tripStartInput.value = todayStr;
    tripEndInput.value = todayStr;
    tripEndInput.min = todayStr;
    tripDestinationInput.value = "";
    tripNoteInput.value = "";
    showTripFormError("");

    tripModalBackdrop.hidden = false;
    setTimeout(function () { tripNameInput.focus(); }, 30);
  }

  function openEditTripModal(tripId) {
    var trip = state.trips.find(function (item) { return item.id === tripId; });
    if (!trip) return;

    state.editingTripId = trip.id;
    tripModalTitle.textContent = "編輯旅程";
    saveTripBtn.textContent = "儲存變更";

    tripIdInput.value = trip.id;
    tripNameInput.value = trip.name;
    tripStartInput.value = trip.startDate;
    tripEndInput.value = trip.endDate;
    tripEndInput.min = trip.startDate;
    tripDestinationInput.value = trip.destination || "";
    tripNoteInput.value = trip.note || "";
    showTripFormError("");

    tripModalBackdrop.hidden = false;
    setTimeout(function () { tripNameInput.focus(); }, 30);
  }

  function closeTripModal() {
    tripModalBackdrop.hidden = true;
    state.editingTripId = null;
    showTripFormError("");
  }

  function handleStartDateChange() {
    var startVal = tripStartInput.value;
    if (!startVal) {
      tripEndInput.removeAttribute("min");
      return;
    }
    tripEndInput.min = startVal;
    if (!tripEndInput.value || tripEndInput.value < startVal) {
      tripEndInput.value = startVal;
    }
  }

  function handleTripFormSubmit(event) {
    event.preventDefault();
    showTripFormError("");

    var name = tripNameInput.value.trim();
    var startDate = tripStartInput.value;
    var endDate = tripEndInput.value;
    var destination = tripDestinationInput.value.trim();
    var note = tripNoteInput.value.trim();

    if (!name) {
      showTripFormError("請填寫旅程名稱。");
      tripNameInput.focus();
      return;
    }
    if (!startDate) {
      showTripFormError("請選擇出發日。");
      tripStartInput.focus();
      return;
    }
    if (!endDate) {
      showTripFormError("請選擇回程日。");
      tripEndInput.focus();
      return;
    }
    if (endDate < startDate) {
      showTripFormError("回程日不能早於出發日，請重新確認日期。");
      tripEndInput.focus();
      return;
    }

    var payload = {
      name: name,
      startDate: startDate,
      endDate: endDate,
      destination: destination,
      note: note
    };

    var result = state.editingTripId
      ? window.NextTravelStorage.updateTrip(state.editingTripId, payload)
      : window.NextTravelStorage.createTrip(payload);

    if (!result.ok) {
      showTripFormError(result.error || "儲存時發生狀況，請再試一次。");
      return;
    }

    state.trips = result.trips;
    closeTripModal();
    renderTrips();

    if (result.migratedCount > 0) {
      showStorageNotice(
        "旅程天數已縮短，原本多出天數裡的 " + result.migratedCount + " 筆行程已自動移回「待排區」，不會遺失。"
      );
    }
  }

  /* =========================================================
     第二層：新增／編輯單筆行程視窗
     ========================================================= */
  function populateItemTargetOptions(trip, selectedContainerId) {
    itemTargetSelect.innerHTML = "";

    var optUnscheduled = document.createElement("option");
    optUnscheduled.value = "unscheduled";
    optUnscheduled.textContent = "待排區（未決定哪一天）";
    itemTargetSelect.appendChild(optUnscheduled);

    trip.days.forEach(function (day, index) {
      var opt = document.createElement("option");
      opt.value = day.id;
      opt.textContent = "Day " + (index + 1) + " ・ " + getDayDateLabel(trip.startDate, index);
      itemTargetSelect.appendChild(opt);
    });

    itemTargetSelect.value = selectedContainerId || "unscheduled";
  }

  function normalizeTimeInput(rawValue) {
    var trimmed = String(rawValue || "").trim();
    if (!trimmed) return "";

    // 將全形數字與全形冒號轉成半形，方便中文輸入法直接打時間
    var halfWidth = trimmed
      .replace(/[０-９]/g, function (ch) {
        return String.fromCharCode(ch.charCodeAt(0) - 0xFEE0);
      })
      .replace(/：/g, ":");

    var compactMatch = halfWidth.match(/^(\d{2})(\d{2})$/);
    if (compactMatch) {
      var hh1 = Number(compactMatch[1]);
      var mm1 = Number(compactMatch[2]);
      if (hh1 <= 23 && mm1 <= 59) {
        return compactMatch[1] + ":" + compactMatch[2];
      }
    }

    var colonMatch = halfWidth.match(/^(\d{1,2})\s*:\s*(\d{2})$/);
    if (colonMatch) {
      var hh2 = Number(colonMatch[1]);
      var mm2 = Number(colonMatch[2]);
      if (hh2 <= 23 && mm2 <= 59) {
        return String(hh2).padStart(2, "0") + ":" + colonMatch[2];
      }
    }

    return halfWidth;
  }

  function syncClearTimeBtn() {
    clearItemTimeBtn.hidden = !itemTimeInput.value;
  }

  function showItemFormError(message) {
    if (!message) {
      itemFormError.hidden = true;
      itemFormError.textContent = "";
      return;
    }
    itemFormError.textContent = message;
    itemFormError.hidden = false;
  }

  function openAddItemModal(defaultContainerId) {
    var trip = getActiveTrip();
    if (!trip) return;

    state.editingItemId = null;
    state.editingItemContainerId = defaultContainerId || "unscheduled";

    itemModalTitle.textContent = "新增行程";
    saveItemBtn.textContent = "儲存行程";
    populateItemTargetOptions(trip, state.editingItemContainerId);

    itemTimeInput.value = "";
    itemLocationInput.value = "";
    itemNoteInput.value = "";
    syncClearTimeBtn();
    showItemFormError("");

    itemModalBackdrop.hidden = false;
    setTimeout(function () { itemLocationInput.focus(); }, 30);
  }

  function openEditItemModal(item, containerId) {
    var trip = getActiveTrip();
    if (!trip) return;

    state.editingItemId = item.id;
    state.editingItemContainerId = containerId;

    itemModalTitle.textContent = "編輯行程";
    saveItemBtn.textContent = "儲存變更";
    populateItemTargetOptions(trip, containerId);

    itemTimeInput.value = item.time || "";
    itemLocationInput.value = item.location || "";
    itemNoteInput.value = item.note || "";
    syncClearTimeBtn();
    showItemFormError("");

    itemModalBackdrop.hidden = false;
    setTimeout(function () { itemLocationInput.focus(); }, 30);
  }

  function closeItemModal() {
    itemModalBackdrop.hidden = true;
    state.editingItemId = null;
    showItemFormError("");
  }

  function handleItemFormSubmit(event) {
    event.preventDefault();
    showItemFormError("");

    var trip = getActiveTrip();
    if (!trip) return;

    var targetContainerId = itemTargetSelect.value || "unscheduled";
    var time = normalizeTimeInput(itemTimeInput.value);
    var location = itemLocationInput.value.trim();
    var note = itemNoteInput.value.trim();

    if (!location) {
      showItemFormError("請填寫地點名稱。");
      itemLocationInput.focus();
      return;
    }

    var payload = {
      time: time,
      location: location,
      note: note
    };

    var result = state.editingItemId
      ? window.NextTravelStorage.updateItineraryItem(
          trip.id,
          state.editingItemId,
          targetContainerId,
          payload
        )
      : window.NextTravelStorage.addItineraryItem(
          trip.id,
          targetContainerId,
          payload
        );

    if (!result.ok) {
      showItemFormError(result.error || "儲存行程時發生狀況，請再試一次。");
      return;
    }

    state.trips = result.trips;
    closeItemModal();
    renderTripDetail();
  }

  /* =========================================================
     第二層：移動行程到其他天／待排區視窗
     ========================================================= */
  function openMoveItemModal(item, fromContainerId) {
    var trip = getActiveTrip();
    if (!trip) return;

    state.movingItemId = item.id;
    state.movingFromContainerId = fromContainerId;
    moveItemPreview.textContent = (item.time ? item.time + " " : "") + item.location;

    moveTargetList.innerHTML = "";

    function createTargetBtn(targetId, labelText) {
      var isCurrent = targetId === fromContainerId;
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "move-target-btn";
      btn.disabled = isCurrent;

      var nameSpan = document.createElement("span");
      nameSpan.textContent = labelText;
      btn.appendChild(nameSpan);

      if (isCurrent) {
        var curTag = document.createElement("span");
        curTag.className = "move-current-tag";
        curTag.textContent = "目前位置";
        btn.appendChild(curTag);
      } else {
        btn.addEventListener("click", function () {
          executeMoveItem(targetId);
        });
      }

      moveTargetList.appendChild(btn);
    }

    createTargetBtn("unscheduled", "待排區（未決定哪一天）");
    trip.days.forEach(function (day, index) {
      createTargetBtn(day.id, "Day " + (index + 1) + " ・ " + getDayDateLabel(trip.startDate, index));
    });

    moveModalBackdrop.hidden = false;
  }

  function closeMoveModal() {
    moveModalBackdrop.hidden = true;
    state.movingItemId = null;
    state.movingFromContainerId = null;
  }

  function executeMoveItem(toContainerId) {
    if (!state.activeTripId || !state.movingItemId || !state.movingFromContainerId) return;

    var result = window.NextTravelStorage.moveItineraryItem(state.activeTripId, {
      itemId: state.movingItemId,
      fromContainerId: state.movingFromContainerId,
      toContainerId: toContainerId
    });

    closeMoveModal();

    if (!result.ok) {
      showDetailNotice(result.error || "移動失敗，請再試一次。");
      return;
    }

    state.trips = result.trips;
    renderTripDetail();
  }

  /* =========================================================
     增減天數與防誤觸確認視窗
     ========================================================= */
  function openConfirmModal(options) {
    confirmModalBadge.textContent = options.badge || "確認提醒";
    confirmModalTitle.textContent = options.title;
    confirmModalDesc.textContent = options.desc;
    acceptConfirmBtn.textContent = options.confirmLabel || "確定";
    state.pendingConfirmAction = options.onConfirm;

    confirmModalBackdrop.hidden = false;
    cancelConfirmBtn.focus();
  }

  function closeConfirmModal() {
    confirmModalBackdrop.hidden = true;
    state.pendingConfirmAction = null;
  }

  function requestDeleteTrip(tripId) {
    var trip = state.trips.find(function (item) { return item.id === tripId; });
    if (!trip) return;

    openConfirmModal({
      badge: "確認刪除",
      title: "確定要刪除這趟旅程嗎？",
      desc: "刪除「" + trip.name + "」後，這趟旅程的記錄將無法復原。",
      confirmLabel: "確定刪除",
      onConfirm: function () {
        var result = window.NextTravelStorage.deleteTrip(trip.id);
        if (!result.ok) {
          showStorageNotice(result.error || "刪除失敗，請稍後再試。");
          return;
        }
        state.trips = result.trips;
        renderTrips();
      }
    });
  }

  function requestDeleteItem(item) {
    if (!state.activeTripId) return;

    openConfirmModal({
      badge: "確認刪除",
      title: "確定要刪除這筆行程嗎？",
      desc: "將刪除「" + item.location + "」。",
      confirmLabel: "確定刪除",
      onConfirm: function () {
        var result = window.NextTravelStorage.deleteItineraryItem(state.activeTripId, item.id);
        if (!result.ok) {
          showDetailNotice(result.error || "刪除行程失敗。");
          return;
        }
        state.trips = result.trips;
        renderTripDetail();
      }
    });
  }

  function requestDeleteDay(day, dayIndex) {
    var trip = getActiveTrip();
    if (!trip) return;

    if (trip.days.length <= 1) {
      showDetailNotice("旅程至少需要保留一天。");
      return;
    }

    var itemCount = day.items ? day.items.length : 0;
    var dayLabel = "Day " + (dayIndex + 1) + "（" + getDayDateLabel(trip.startDate, dayIndex) + "）";

    var descText = itemCount > 0
      ? "這一天目前有 " + itemCount + " 筆行程。刪除後，系統會先將這 " + itemCount + " 筆行程安全移回「待排區」，不會遺失資料。"
      : "確定要刪除 " + dayLabel + " 嗎？後面的天數與旅程結束日會自動往前順延調整。";

    openConfirmModal({
      badge: itemCount > 0 ? "保護行程提醒" : "確認刪除天數",
      title: "要刪除 " + dayLabel + " 嗎？",
      desc: descText,
      confirmLabel: itemCount > 0 ? "移回待排區並刪除" : "確定刪除",
      onConfirm: function () {
        var result = window.NextTravelStorage.deleteDay(trip.id, day.id);
        if (!result.ok) {
          showDetailNotice(result.error || "刪除天數失敗。");
          return;
        }
        state.trips = result.trips;
        renderTripDetail();
        if (result.movedCount > 0) {
          showDetailNotice(
            "已將原 " + dayLabel + " 的 " + result.movedCount + " 筆行程安全移回「待排區」。"
          );
        }
      }
    });
  }

  function handleAddDay() {
    var trip = getActiveTrip();
    if (!trip) return;

    var result = window.NextTravelStorage.addDay(trip.id);
    if (!result.ok) {
      showDetailNotice(result.error || "新增天數失敗。");
      return;
    }

    state.trips = result.trips;
    showDetailNotice("");
    renderTripDetail();
  }

  /* =========================================================
     第二層「採買清單」表單、照片壓縮與放大預覽
     ========================================================= */
  function showShoppingFormError(message) {
    if (!message) {
      shoppingFormError.hidden = true;
      shoppingFormError.textContent = "";
      return;
    }
    shoppingFormError.textContent = message;
    shoppingFormError.hidden = false;
  }

  function syncShoppingPhotoPreview(statusText) {
    if (state.shoppingPhotoDraft) {
      shoppingPhotoPreviewImg.src = state.shoppingPhotoDraft;
      shoppingPhotoPreviewBox.hidden = false;
      removeShoppingPhotoBtn.hidden = false;
    } else {
      shoppingPhotoPreviewImg.removeAttribute("src");
      shoppingPhotoPreviewBox.hidden = true;
      removeShoppingPhotoBtn.hidden = true;
    }

    if (statusText) {
      shoppingPhotoStatus.textContent = statusText;
      shoppingPhotoStatus.hidden = false;
    } else {
      shoppingPhotoStatus.textContent = "";
      shoppingPhotoStatus.hidden = true;
    }
  }

  function compressImageFile(file) {
    return new Promise(function (resolve, reject) {
      var reader = new FileReader();
      reader.onerror = function () {
        reject(new Error("讀取照片失敗，請換一張再試。"));
      };
      reader.onload = function (e) {
        var img = new Image();
        img.onerror = function () {
          reject(new Error("這張照片格式無法辨識，請選擇常見的手機照片。"));
        };
        img.onload = function () {
          try {
            var maxSide = 900;
            var width = img.naturalWidth || img.width;
            var height = img.naturalHeight || img.height;

            if (width > maxSide || height > maxSide) {
              if (width >= height) {
                height = Math.round((height * maxSide) / width);
                width = maxSide;
              } else {
                width = Math.round((width * maxSide) / height);
                height = maxSide;
              }
            }

            var canvas = document.createElement("canvas");
            canvas.width = width;
            canvas.height = height;
            var ctx = canvas.getContext("2d");
            ctx.fillStyle = "#FFFFFF";
            ctx.fillRect(0, 0, width, height);
            ctx.drawImage(img, 0, 0, width, height);

            var dataUrl = canvas.toDataURL("image/jpeg", 0.72);
            resolve(dataUrl);
          } catch (err) {
            reject(new Error("處理照片時發生問題，請再試一次。"));
          }
        };
        img.src = e.target.result;
      };
      reader.readAsDataURL(file);
    });
  }

  function handleShoppingPhotoSelected(event) {
    var file = event.target.files && event.target.files[0];
    if (!file) return;

    showShoppingFormError("");
    state.isCompressingPhoto = true;
    saveShoppingBtn.disabled = true;
    syncShoppingPhotoPreview("正在把照片壓縮為適合手機保存的大小…");

    compressImageFile(file)
      .then(function (dataUrl) {
        state.shoppingPhotoDraft = dataUrl;
        state.isCompressingPhoto = false;
        saveShoppingBtn.disabled = false;
        syncShoppingPhotoPreview("照片已壓縮完成，可安全離線保存。");
      })
      .catch(function (err) {
        state.isCompressingPhoto = false;
        saveShoppingBtn.disabled = false;
        syncShoppingPhotoPreview("");
        showShoppingFormError(err.message || "照片處理失敗。");
      })
      .finally(function () {
        shoppingPhotoInput.value = "";
      });
  }

  function syncShoppingActualSection() {
    shoppingActualCurrencyTag.textContent = shoppingCurrencySelect.value || "JPY";
    shoppingActualGroup.hidden = !shoppingBoughtCheckbox.checked;
  }

  function openAddShoppingModal() {
    var trip = getActiveTrip();
    if (!trip) return;

    state.editingShoppingId = null;
    state.shoppingPhotoDraft = "";
    state.isCompressingPhoto = false;
    saveShoppingBtn.disabled = false;

    shoppingModalTitle.textContent = "新增採買品項";
    saveShoppingBtn.textContent = "儲存品項";
    shoppingNameInput.value = "";
    shoppingStoreInput.value = "";
    shoppingCurrencySelect.value = "JPY";
    shoppingBudgetInput.value = "";
    shoppingBoughtCheckbox.checked = false;
    shoppingActualInput.value = "";
    syncShoppingActualSection();
    shoppingPhotoInput.value = "";
    syncShoppingPhotoPreview("");
    showShoppingFormError("");

    shoppingModalBackdrop.hidden = false;
    setTimeout(function () { shoppingNameInput.focus(); }, 30);
  }

  function openEditShoppingModal(item, focusActual) {
    state.editingShoppingId = item.id;
    state.shoppingPhotoDraft = item.photoDataUrl || "";
    state.isCompressingPhoto = false;
    saveShoppingBtn.disabled = false;

    shoppingModalTitle.textContent = "編輯採買品項";
    saveShoppingBtn.textContent = "儲存變更";
    shoppingNameInput.value = item.name || "";
    shoppingStoreInput.value = item.store || "";
    shoppingCurrencySelect.value = item.currency || "JPY";
    shoppingBudgetInput.value = typeof item.budgetAmount === "number" ? String(item.budgetAmount) : "";
    shoppingBoughtCheckbox.checked = Boolean(item.bought);
    shoppingActualInput.value = typeof item.actualAmount === "number" ? String(item.actualAmount) : "";
    syncShoppingActualSection();
    shoppingPhotoInput.value = "";
    syncShoppingPhotoPreview(item.photoDataUrl ? "目前已附帶照片，可更換或移除。" : "");
    showShoppingFormError("");

    shoppingModalBackdrop.hidden = false;
    setTimeout(function () {
      if (focusActual && shoppingBoughtCheckbox.checked) {
        shoppingActualInput.focus();
      } else {
        shoppingNameInput.focus();
      }
    }, 30);
  }

  function closeShoppingModal() {
    shoppingModalBackdrop.hidden = true;
    state.editingShoppingId = null;
    state.shoppingPhotoDraft = "";
    state.isCompressingPhoto = false;
    saveShoppingBtn.disabled = false;
    showShoppingFormError("");
  }

  function handleShoppingFormSubmit(event) {
    event.preventDefault();
    if (state.isCompressingPhoto) return;
    showShoppingFormError("");

    var trip = getActiveTrip();
    if (!trip) return;

    var name = shoppingNameInput.value.trim();
    var store = shoppingStoreInput.value.trim();
    var currency = shoppingCurrencySelect.value || "JPY";
    var rawBudget = shoppingBudgetInput.value.trim();
    var isBought = shoppingBoughtCheckbox.checked;
    var rawActual = shoppingActualInput.value.trim();

    if (!name) {
      showShoppingFormError("請填寫採買品項名稱。");
      shoppingNameInput.focus();
      return;
    }

    var budgetAmount = null;
    if (rawBudget !== "") {
      var parsedNum = Number(rawBudget);
      if (!isFinite(parsedNum) || parsedNum < 0) {
        showShoppingFormError("預估金額請輸入 0 以上的數字。");
        shoppingBudgetInput.focus();
        return;
      }
      budgetAmount = parsedNum;
    }

    var actualAmount = null;
    if (isBought && rawActual !== "") {
      var parsedActual = Number(rawActual);
      if (!isFinite(parsedActual) || parsedActual < 0) {
        showShoppingFormError("實際花費請輸入 0 以上的數字。");
        shoppingActualInput.focus();
        return;
      }
      actualAmount = parsedActual;
    }

    var payload = {
      name: name,
      store: store,
      budgetAmount: budgetAmount,
      bought: isBought,
      actualAmount: actualAmount,
      currency: currency,
      photoDataUrl: state.shoppingPhotoDraft
    };

    var result = state.editingShoppingId
      ? window.NextTravelStorage.updateShoppingItem(trip.id, state.editingShoppingId, payload)
      : window.NextTravelStorage.addShoppingItem(trip.id, payload);

    if (!result.ok) {
      showShoppingFormError(result.error || "儲存失敗，請再試一次。");
      return;
    }

    state.trips = result.trips;
    closeShoppingModal();
    renderTripDetail();
  }

  function requestDeleteShoppingItem(item) {
    if (!state.activeTripId) return;
    openConfirmModal({
      badge: "確認刪除",
      title: "確定要刪除這筆採買品項嗎？",
      desc: "將刪除「" + item.name + "」。",
      confirmLabel: "確定刪除",
      onConfirm: function () {
        var result = window.NextTravelStorage.deleteShoppingItem(state.activeTripId, item.id);
        if (!result.ok) {
          showDetailNotice(result.error || "刪除失敗。");
          return;
        }
        state.trips = result.trips;
        renderTripDetail();
      }
    });
  }

  function openPhotoViewer(src, caption) {
    photoViewerImg.src = src;
    photoViewerCaption.textContent = caption || "";
    photoViewerBackdrop.hidden = false;
  }

  function closePhotoViewer() {
    photoViewerBackdrop.hidden = true;
    photoViewerImg.removeAttribute("src");
  }

  /* =========================================================
     第二層「準備物品」物品與行李分類表單
     ========================================================= */
  function showPackingFormError(message) {
    if (!message) {
      packingFormError.hidden = true;
      packingFormError.textContent = "";
      return;
    }
    packingFormError.textContent = message;
    packingFormError.hidden = false;
  }

  function populatePackingGroupOptions(trip, selectedGroupId) {
    packingGroupSelect.innerHTML = "";
    var groups = Array.isArray(trip.packingGroups) ? trip.packingGroups : [];

    groups.forEach(function (group) {
      var opt = document.createElement("option");
      opt.value = group.id;
      opt.textContent = group.name;
      packingGroupSelect.appendChild(opt);
    });

    if (selectedGroupId && groups.some(function (g) { return g.id === selectedGroupId; })) {
      packingGroupSelect.value = selectedGroupId;
    } else if (groups.length > 0) {
      packingGroupSelect.value = groups[0].id;
    }
  }

  function openAddPackingModal(defaultGroupId) {
    var trip = getActiveTrip();
    if (!trip) return;

    var groups = Array.isArray(trip.packingGroups) ? trip.packingGroups : [];
    if (groups.length === 0) {
      showDetailNotice("請先新增一個行李分類（例如：小包包），再放入準備物品。");
      openAddPackingGroupModal();
      return;
    }

    state.editingPackingId = null;
    packingModalTitle.textContent = "新增準備物品";
    savePackingBtn.textContent = "儲存物品";
    populatePackingGroupOptions(trip, defaultGroupId || groups[0].id);
    packingNameInput.value = "";
    showPackingFormError("");

    packingModalBackdrop.hidden = false;
    setTimeout(function () { packingNameInput.focus(); }, 30);
  }

  function openEditPackingModal(item, groupId) {
    var trip = getActiveTrip();
    if (!trip) return;

    state.editingPackingId = item.id;
    packingModalTitle.textContent = "編輯準備物品";
    savePackingBtn.textContent = "儲存變更";
    populatePackingGroupOptions(trip, groupId);
    packingNameInput.value = item.name || "";
    showPackingFormError("");

    packingModalBackdrop.hidden = false;
    setTimeout(function () { packingNameInput.focus(); }, 30);
  }

  function closePackingModal() {
    packingModalBackdrop.hidden = true;
    state.editingPackingId = null;
    showPackingFormError("");
  }

  function handlePackingFormSubmit(event) {
    event.preventDefault();
    showPackingFormError("");

    var trip = getActiveTrip();
    if (!trip) return;

    var targetGroupId = packingGroupSelect.value;
    var name = packingNameInput.value.trim();

    if (!targetGroupId) {
      showPackingFormError("請選擇要放在哪個行李分類。");
      packingGroupSelect.focus();
      return;
    }
    if (!name) {
      showPackingFormError("請填寫物品名稱。");
      packingNameInput.focus();
      return;
    }

    var result = state.editingPackingId
      ? window.NextTravelStorage.updatePackingItem(trip.id, state.editingPackingId, targetGroupId, { name: name })
      : window.NextTravelStorage.addPackingItem(trip.id, targetGroupId, { name: name });

    if (!result.ok) {
      showPackingFormError(result.error || "儲存失敗，請再試一次。");
      return;
    }

    state.trips = result.trips;
    closePackingModal();
    renderTripDetail();
  }

  function requestDeletePackingItem(item) {
    if (!state.activeTripId) return;
    openConfirmModal({
      badge: "確認刪除",
      title: "確定要刪除這項物品嗎？",
      desc: "將從準備清單移除「" + item.name + "」。",
      confirmLabel: "確定刪除",
      onConfirm: function () {
        var result = window.NextTravelStorage.deletePackingItem(state.activeTripId, item.id);
        if (!result.ok) {
          showDetailNotice(result.error || "刪除失敗。");
          return;
        }
        state.trips = result.trips;
        renderTripDetail();
      }
    });
  }

  function showPackingGroupFormError(message) {
    if (!message) {
      packingGroupFormError.hidden = true;
      packingGroupFormError.textContent = "";
      return;
    }
    packingGroupFormError.textContent = message;
    packingGroupFormError.hidden = false;
  }

  function openAddPackingGroupModal() {
    var trip = getActiveTrip();
    if (!trip) return;

    state.editingPackingGroupId = null;
    packingGroupModalTitle.textContent = "新增行李分類";
    savePackingGroupBtn.textContent = "儲存分類";
    packingGroupNameInput.value = "";
    showPackingGroupFormError("");

    packingGroupModalBackdrop.hidden = false;
    setTimeout(function () { packingGroupNameInput.focus(); }, 30);
  }

  function openEditPackingGroupModal(group) {
    state.editingPackingGroupId = group.id;
    packingGroupModalTitle.textContent = "編輯行李分類";
    savePackingGroupBtn.textContent = "儲存變更";
    packingGroupNameInput.value = group.name || "";
    showPackingGroupFormError("");

    packingGroupModalBackdrop.hidden = false;
    setTimeout(function () { packingGroupNameInput.focus(); }, 30);
  }

  function closePackingGroupModal() {
    packingGroupModalBackdrop.hidden = true;
    state.editingPackingGroupId = null;
    showPackingGroupFormError("");
  }

  function handlePackingGroupFormSubmit(event) {
    event.preventDefault();
    showPackingGroupFormError("");

    var trip = getActiveTrip();
    if (!trip) return;

    var name = packingGroupNameInput.value.trim();
    if (!name) {
      showPackingGroupFormError("請填寫行李分類名稱。");
      packingGroupNameInput.focus();
      return;
    }

    var result = state.editingPackingGroupId
      ? window.NextTravelStorage.updatePackingGroup(trip.id, state.editingPackingGroupId, { name: name })
      : window.NextTravelStorage.addPackingGroup(trip.id, { name: name });

    if (!result.ok) {
      showPackingGroupFormError(result.error || "儲存失敗，請再試一次。");
      return;
    }

    state.trips = result.trips;
    showDetailNotice("");
    closePackingGroupModal();
    renderTripDetail();
  }

  function requestDeletePackingGroup(group) {
    if (!state.activeTripId) return;
    var itemCount = Array.isArray(group.items) ? group.items.length : 0;
    var descText = itemCount > 0
      ? "「" + group.name + "」裡面還有 " + itemCount + " 項物品，刪除分類後這些物品也會一併移除。"
      : "確定要刪除「" + group.name + "」這個行李分類嗎？";

    openConfirmModal({
      badge: itemCount > 0 ? "連同物品移除提醒" : "確認刪除分類",
      title: "確定要刪除「" + group.name + "」嗎？",
      desc: descText,
      confirmLabel: "確定刪除",
      onConfirm: function () {
        var result = window.NextTravelStorage.deletePackingGroup(state.activeTripId, group.id);
        if (!result.ok) {
          showDetailNotice(result.error || "刪除失敗。");
          return;
        }
        state.trips = result.trips;
        renderTripDetail();
      }
    });
  }

  /* =========================================================
     階段四：離線雙軌備份還原 ＋ 旅伴行程分享
     ========================================================= */
  function downloadTextFile(filename, content, mimeType) {
    var blob = new Blob([content], { type: mimeType });
    var url = URL.createObjectURL(blob);
    var anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = filename;
    anchor.style.display = "none";
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
    setTimeout(function () {
      URL.revokeObjectURL(url);
    }, 1500);
  }

  function shareOrDownloadFile(filename, content, mimeType) {
    try {
      if (
        typeof File === "function" &&
        navigator.share &&
        typeof navigator.canShare === "function"
      ) {
        var fileObj = new File([content], filename, { type: mimeType });
        if (navigator.canShare({ files: [fileObj] })) {
          return navigator.share({
            files: [fileObj]
          }).then(function () {
            return "shared";
          }).catch(function (err) {
            if (err && err.name === "AbortError") {
              return "cancelled";
            }
            downloadTextFile(filename, content, mimeType);
            return "downloaded";
          });
        }
      }
    } catch (err) {
      // 若裝置不支援直接呼叫分享選單，自動改用檔案下載
    }

    downloadTextFile(filename, content, mimeType);
    return Promise.resolve("downloaded");
  }

  function formatBackupTimestamp(isoStr) {
    if (!isoStr) return "";
    var d = new Date(isoStr);
    if (isNaN(d.getTime())) return "";
    var y = d.getFullYear();
    var m = String(d.getMonth() + 1).padStart(2, "0");
    var day = String(d.getDate()).padStart(2, "0");
    var hh = String(d.getHours()).padStart(2, "0");
    var mm = String(d.getMinutes()).padStart(2, "0");
    return y + "/" + m + "/" + day + " " + hh + ":" + mm;
  }

  function showBackupFeedback(message, type) {
    if (!message) {
      backupModalFeedback.hidden = true;
      backupModalFeedback.textContent = "";
      backupModalFeedback.className = "backup-feedback";
      return;
    }
    backupModalFeedback.textContent = message;
    backupModalFeedback.className = "backup-feedback";
    if (type === "error") {
      backupModalFeedback.classList.add("is-error");
    } else if (type === "success") {
      backupModalFeedback.classList.add("is-success");
    }
    backupModalFeedback.hidden = false;
  }

  function updateBackupModalStats() {
    var tripCount = state.trips.length;
    var photoCount = window.NextTravelStorage.countTripsPhotos(state.trips);
    backupCurrentStats.textContent =
      "目前裝置內共有 " + tripCount + " 趟旅程・" + photoCount + " 張採買照片";
  }

  function openBackupModal() {
    updateBackupModalStats();
    showBackupFeedback("", "");
    backupFileInput.value = "";
    backupModalBackdrop.hidden = false;
  }

  function closeBackupModal() {
    backupModalBackdrop.hidden = true;
    backupFileInput.value = "";
    showBackupFeedback("", "");
  }

  function openRestoreChoiceModal(inspected) {
    state.pendingBackupData = inspected;
    var timeLabel = formatBackupTimestamp(inspected.exportedAt);
    restoreChoiceSummary.textContent =
      "這份備份包含 " + inspected.tripCount + " 趟旅程、共 " + inspected.photoCount + " 張採買照片" +
      (timeLabel ? "（匯出時間：" + timeLabel + "）" : "") + "。";
    restoreChoiceModalBackdrop.hidden = false;
  }

  function closeRestoreChoiceModal() {
    restoreChoiceModalBackdrop.hidden = true;
    state.pendingBackupData = null;
  }

  function handleExportSingleTrip(tripId) {
    var result = window.NextTravelStorage.exportSingleTripBackup(tripId);
    if (!result.ok) {
      showStorageNotice(result.error || "匯出備份失敗。");
      return;
    }
    downloadTextFile(result.filename, result.jsonText, "application/json;charset=utf-8");
    showStorageNotice("");
    showOverviewInfoNotice(
      "已下載「" + result.tripName + "」的備份檔（含 " + result.photoCount + " 張採買照片）。"
    );
  }

  function handleExportAllBackup() {
    showBackupFeedback("", "");
    if (state.trips.length === 0) {
      showBackupFeedback("目前還沒有任何旅程可以匯出，請先新增一趟旅程。", "error");
      return;
    }

    var result = window.NextTravelStorage.exportAllTripsBackup();
    if (!result.ok) {
      showBackupFeedback(result.error || "匯出全部備份失敗。", "error");
      return;
    }

    downloadTextFile(result.filename, result.jsonText, "application/json;charset=utf-8");
    var msg =
      "已匯出全部 " + result.tripCount + " 趟旅程備份檔（含 " + result.photoCount + " 張採買照片）。";
    showBackupFeedback(msg, "success");
    showOverviewInfoNotice(msg);
  }

  function triggerBackupFilePicker(intent) {
    state.backupImportIntent = intent;
    showBackupFeedback("", "");
    backupFileInput.value = "";
    backupFileInput.click();
  }

  function executeSingleTripImport(tripData) {
    var result = window.NextTravelStorage.importSingleTripBackup(tripData);
    if (!result.ok) {
      showBackupFeedback(result.error || "匯入失敗，請確認儲存空間是否足夠。", "error");
      return;
    }

    state.trips = result.trips;
    closeBackupModal();
    renderTrips();

    var copyNote = result.addedAsCopy ? "（已另存為一趟新旅程，未覆蓋原本資料）" : "";
    showStorageNotice("");
    showOverviewInfoNotice(
      "已匯入「" + result.trip.name + "」（含 " + result.photoCount + " 張採買照片）" + copyNote + "。"
    );
  }

  function executeAllTripsRestore(inspected, mode) {
    var result = window.NextTravelStorage.importAllTripsBackup(inspected.trips, mode);
    if (!result.ok) {
      if (!backupModalBackdrop.hidden) {
        showBackupFeedback(result.error || "還原失敗，原本的旅程資料未被修改。", "error");
      } else {
        showStorageNotice(result.error || "還原失敗，原本的旅程資料未被修改。");
      }
      return;
    }

    state.trips = result.trips;
    closeRestoreChoiceModal();
    closeBackupModal();
    renderTrips();
    showStorageNotice("");

    if (result.mode === "replace") {
      showOverviewInfoNotice(
        "已完整還原 " + result.totalCount + " 趟旅程（含 " + result.photoCount + " 張採買照片）。"
      );
    } else {
      var detailParts = ["新加入 " + result.addedCount + " 趟旅程（含 " + result.photoCount + " 張照片）"];
      if (result.skippedCount > 0) {
        detailParts.push("另有 " + result.skippedCount + " 趟已存在而保留原樣");
      }
      showOverviewInfoNotice("合併匯入完成：" + detailParts.join("，") + "。");
    }
  }

  function confirmSingleTripImport(tripData, photoCount) {
    var dateRange = formatDisplayDate(tripData.startDate) + " ～ " + formatDisplayDate(tripData.endDate);
    openConfirmModal({
      badge: "匯入單一旅程",
      title: "確定要匯入這趟旅程嗎？",
      desc:
        "將匯入「" + tripData.name + "」（" + dateRange + "，含 " + photoCount + " 張採買照片）。" +
        "若裝置內已有相同旅程，會自動建立成一趟獨立的新旅程，不會蓋掉原本記錄。",
      confirmLabel: "確定匯入",
      onConfirm: function () {
        executeSingleTripImport(tripData);
      }
    });
  }

  function handleBackupFileSelected(event) {
    var file = event.target.files && event.target.files[0];
    if (!file) return;

    var intent = state.backupImportIntent || "all";
    backupFileInput.value = "";

    var reader = new FileReader();
    reader.onerror = function () {
      showBackupFeedback("讀取檔案失敗，請確認檔案是否完整。", "error");
    };
    reader.onload = function (e) {
      var rawText = typeof e.target.result === "string" ? e.target.result : "";
      var inspected = window.NextTravelStorage.inspectBackupText(rawText);

      if (!inspected.ok) {
        showBackupFeedback(inspected.error || "無法辨識這份備份檔。", "error");
        return;
      }

      if (inspected.tripCount === 0) {
        showBackupFeedback("這份備份檔裡面沒有任何旅程資料。", "error");
        return;
      }

      if (inspected.backupType === "single") {
        confirmSingleTripImport(inspected.trips[0], inspected.photoCount);
        return;
      }

      // backupType === "all"
      if (intent === "single") {
        if (inspected.tripCount === 1) {
          confirmSingleTripImport(inspected.trips[0], inspected.photoCount);
        } else {
          showBackupFeedback(
            "您選到的是「全部旅程備份檔」（內含 " + inspected.tripCount + " 趟旅程），請改點上方的「從全部備份檔還原」。",
            "error"
          );
        }
        return;
      }

      if (state.trips.length === 0) {
        openConfirmModal({
          badge: "還原全部備份",
          title: "確定要還原這份備份嗎？",
          desc:
            "即將還原 " + inspected.tripCount + " 趟旅程（含 " + inspected.photoCount + " 張採買照片）。",
          confirmLabel: "確定還原",
          onConfirm: function () {
            executeAllTripsRestore(inspected, "replace");
          }
        });
        return;
      }

      openRestoreChoiceModal(inspected);
    };
    reader.readAsText(file, "UTF-8");
  }

  /* 旅伴分享：只匯出「行程」（不含採買與準備物品） */
  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function buildCompanionTxt(trip) {
    var lines = [];
    lines.push("【" + trip.name + "】");
    lines.push(
      "日期：" + formatDisplayDate(trip.startDate) + " ～ " + formatDisplayDate(trip.endDate)
    );
    if (trip.destination) {
      lines.push("目的地：" + trip.destination);
    }
    if (trip.note) {
      lines.push("－ " + trip.note);
    }
    lines.push("");

    trip.days.forEach(function (day, index) {
      lines.push("Day " + (index + 1) + " ・ " + getDayDateLabel(trip.startDate, index));
      if (!day.items || day.items.length === 0) {
        lines.push("  （這一天目前沒有安排行程）");
      } else {
        day.items.forEach(function (item) {
          var timePrefix = item.time ? item.time + " " : "";
          lines.push("  • " + timePrefix + item.location);
          if (item.note) {
            var noteLines = String(item.note).split(/\r?\n/);
            noteLines.forEach(function (nLine, nIdx) {
              lines.push((nIdx === 0 ? "    － " : "       ") + nLine);
            });
          }
        });
      }
      lines.push("");
    });

    if (Array.isArray(trip.unscheduled) && trip.unscheduled.length > 0) {
      lines.push("【待排區（尚未決定哪一天）】");
      trip.unscheduled.forEach(function (item) {
        var timePrefix = item.time ? item.time + " " : "";
        lines.push("  • " + timePrefix + item.location);
        if (item.note) {
          var uNoteLines = String(item.note).split(/\r?\n/);
          uNoteLines.forEach(function (nLine, nIdx) {
            lines.push((nIdx === 0 ? "    － " : "       ") + nLine);
          });
        }
      });
      lines.push("");
    }

    lines.push("— 由 Next Travel 匯出的行程表 —");
    return "\uFEFF" + lines.join("\r\n");
  }

  function buildCompanionPdfBytes(trip) {
    var PAGE_W = 1240;
    var PAGE_H = 1754;
    var MARGIN_X = 64;
    var TOP_Y = 64;
    var BOTTOM_LIMIT = PAGE_H - 92;
    var CONTENT_W = PAGE_W - MARGIN_X * 2;
    var FONT_FAMILY = '"PingFang TC", "Hiragino Sans", "Noto Sans TC", "Microsoft JhengHei", sans-serif';

    var measureCanvas = document.createElement("canvas");
    var mCtx = measureCanvas.getContext("2d");

    function wrapTextLines(text, fontSpec, maxWidth) {
      mCtx.font = fontSpec;
      var paragraphs = String(text || "").split(/\r?\n/);
      var lines = [];
      for (var p = 0; p < paragraphs.length; p++) {
        var para = paragraphs[p];
        if (!para) {
          lines.push("");
          continue;
        }
        var current = "";
        for (var i = 0; i < para.length; i++) {
          var ch = para.charAt(i);
          var test = current + ch;
          if (current && mCtx.measureText(test).width > maxWidth) {
            lines.push(current);
            current = ch;
          } else {
            current = test;
          }
        }
        if (current) lines.push(current);
      }
      return lines;
    }

    function drawRoundedRect(ctx, x, y, w, h, r) {
      var radius = Math.min(r, w / 2, h / 2);
      ctx.beginPath();
      ctx.moveTo(x + radius, y);
      ctx.lineTo(x + w - radius, y);
      ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
      ctx.lineTo(x + w, y + h - radius);
      ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
      ctx.lineTo(x + radius, y + h);
      ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
      ctx.lineTo(x, y + radius);
      ctx.quadraticCurveTo(x, y, x + radius, y);
      ctx.closePath();
    }

    function newPageCanvas() {
      var canvas = document.createElement("canvas");
      canvas.width = PAGE_W;
      canvas.height = PAGE_H;
      var ctx = canvas.getContext("2d");
      ctx.fillStyle = "#F5F1E8";
      ctx.fillRect(0, 0, PAGE_W, PAGE_H);
      return { canvas: canvas, ctx: ctx };
    }

    var pages = [];
    var currentPage = newPageCanvas();
    pages.push(currentPage);
    var cursorY = TOP_Y;

    // 1. Hero 行程封面標題卡
    var heroPadX = 34;
    var heroPadY = 28;
    var heroInnerW = CONTENT_W - heroPadX * 2 - 10;
    var titleFont = "700 40px " + FONT_FAMILY;
    var titleLines = wrapTextLines(trip.name, titleFont, heroInnerW);
    var dateText = formatDisplayDate(trip.startDate) + " ～ " + formatDisplayDate(trip.endDate);
    var destLines = trip.destination
      ? wrapTextLines("目的地：" + trip.destination, "500 24px " + FONT_FAMILY, heroInnerW)
      : [];
    var noteLines = trip.note
      ? wrapTextLines("－ " + trip.note, "400 23px " + FONT_FAMILY, heroInnerW)
      : [];

    var heroH = heroPadY * 2 + 28 + 12 + titleLines.length * 52 + 8 + 34;
    if (destLines.length > 0) heroH += 12 + destLines.length * 34;
    if (noteLines.length > 0) heroH += 10 + noteLines.length * 33;

    var ctx = currentPage.ctx;
    drawRoundedRect(ctx, MARGIN_X, cursorY, CONTENT_W, heroH, 20);
    ctx.fillStyle = "#FCF9F3";
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = "#E2DACB";
    ctx.stroke();

    // 左側藍染裝飾線
    drawRoundedRect(ctx, MARGIN_X, cursorY, 8, heroH, 4);
    ctx.fillStyle = "#274463";
    ctx.fill();

    var hy = cursorY + heroPadY;
    var hx = MARGIN_X + heroPadX + 4;
    ctx.textBaseline = "top";
    ctx.font = "600 20px " + FONT_FAMILY;
    ctx.fillStyle = "#274463";
    ctx.fillText("Next Travel 行程表", hx, hy);
    hy += 34;

    ctx.font = titleFont;
    ctx.fillStyle = "#232931";
    for (var tl = 0; tl < titleLines.length; tl++) {
      ctx.fillText(titleLines[tl], hx, hy);
      hy += 52;
    }
    hy += 6;

    ctx.font = "600 24px " + FONT_FAMILY;
    ctx.fillStyle = "#586068";
    ctx.fillText(dateText, hx, hy);
    hy += 38;

    if (destLines.length > 0) {
      hy += 8;
      ctx.font = "500 24px " + FONT_FAMILY;
      ctx.fillStyle = "#586068";
      for (var dl = 0; dl < destLines.length; dl++) {
        ctx.fillText(destLines[dl], hx, hy);
        hy += 34;
      }
    }

    if (noteLines.length > 0) {
      hy += 6;
      ctx.font = "400 23px " + FONT_FAMILY;
      ctx.fillStyle = "#586068";
      for (var nl = 0; nl < noteLines.length; nl++) {
        ctx.fillText(noteLines[nl], hx, hy);
        hy += 33;
      }
    }

    cursorY += heroH + 26;

    // 2. 預先計算每一筆行程卡片排版資訊
    var cardPadX = 24;
    var itemInnerW = CONTENT_W - cardPadX * 2 - 44;

    function measureItemLayout(item) {
      var hasTime = Boolean(item.time);
      var timeText = hasTime ? String(item.time) : "";
      var timeBoxW = 0;
      if (hasTime) {
        mCtx.font = "700 21px " + FONT_FAMILY;
        timeBoxW = Math.ceil(mCtx.measureText(timeText).width) + 26;
      }

      var locFont = "700 26px " + FONT_FAMILY;
      var locFirstMaxW = hasTime ? Math.max(240, itemInnerW - timeBoxW - 14) : itemInnerW;
      var locLines = wrapTextLines(item.location, locFont, locFirstMaxW);
      var noteFont = "400 22px " + FONT_FAMILY;
      var iNoteLines = item.note ? wrapTextLines("－ " + item.note, noteFont, itemInnerW) : [];

      var padY = 18;
      var h = padY * 2 + Math.max(hasTime ? 34 : 0, locLines.length * 36);
      if (iNoteLines.length > 0) {
        h += 10 + iNoteLines.length * 31;
      }

      return {
        hasTime: hasTime,
        timeText: timeText,
        timeBoxW: timeBoxW,
        locLines: locLines,
        noteLines: iNoteLines,
        height: h
      };
    }

    function drawItemCard(pageCtx, itemLayout, x, y, w) {
      drawRoundedRect(pageCtx, x, y, w, itemLayout.height, 14);
      pageCtx.fillStyle = "#FFFFFF";
      pageCtx.fill();
      pageCtx.lineWidth = 1.5;
      pageCtx.strokeStyle = "#E2DACB";
      pageCtx.stroke();

      var ix = x + 22;
      var iy = y + 18;
      pageCtx.textBaseline = "top";

      if (itemLayout.hasTime) {
        drawRoundedRect(pageCtx, ix, iy + 1, itemLayout.timeBoxW, 34, 8);
        pageCtx.fillStyle = "#E7EEF4";
        pageCtx.fill();
        pageCtx.font = "700 21px " + FONT_FAMILY;
        pageCtx.fillStyle = "#274463";
        pageCtx.fillText(itemLayout.timeText, ix + 13, iy + 6);
      }

      var locX = itemLayout.hasTime ? ix + itemLayout.timeBoxW + 14 : ix;
      pageCtx.font = "700 26px " + FONT_FAMILY;
      pageCtx.fillStyle = "#232931";
      for (var li = 0; li < itemLayout.locLines.length; li++) {
        pageCtx.fillText(itemLayout.locLines[li], locX, iy + li * 36);
      }

      if (itemLayout.noteLines.length > 0) {
        var ny = iy + Math.max(itemLayout.hasTime ? 34 : 0, itemLayout.locLines.length * 36) + 10;
        pageCtx.font = "400 22px " + FONT_FAMILY;
        pageCtx.fillStyle = "#586068";
        for (var ni = 0; ni < itemLayout.noteLines.length; ni++) {
          pageCtx.fillText(itemLayout.noteLines[ni], ix, ny + ni * 31);
        }
      }
    }

    function renderSectionBlock(options) {
      var itemLayouts = (options.items || []).map(measureItemLayout);
      var headerH = 56;
      var padTop = 22;
      var padBottom = 22;
      var itemGap = 14;
      var emptyH = 64;

      if (itemLayouts.length === 0) {
        var emptyBlockH = padTop + headerH + emptyH + padBottom;
        if (cursorY + emptyBlockH > BOTTOM_LIMIT) {
          currentPage = newPageCanvas();
          pages.push(currentPage);
          cursorY = TOP_Y;
        }
        var eCtx = currentPage.ctx;
        drawRoundedRect(eCtx, MARGIN_X, cursorY, CONTENT_W, emptyBlockH, 18);
        eCtx.fillStyle = options.isUnscheduled ? "#F8F4EC" : "#FCF9F3";
        eCtx.fill();
        eCtx.lineWidth = 2;
        eCtx.strokeStyle = options.isUnscheduled ? "#CFC5B2" : "#E2DACB";
        if (options.isUnscheduled) eCtx.setLineDash([8, 6]);
        eCtx.stroke();
        eCtx.setLineDash([]);

        drawSectionHeader(eCtx, options.badge, options.dateText, options.isUnscheduled, MARGIN_X + cardPadX, cursorY + padTop);

        drawRoundedRect(eCtx, MARGIN_X + cardPadX, cursorY + padTop + headerH, CONTENT_W - cardPadX * 2, emptyH, 12);
        eCtx.strokeStyle = "#E2DACB";
        eCtx.lineWidth = 1.5;
        eCtx.setLineDash([6, 5]);
        eCtx.stroke();
        eCtx.setLineDash([]);

        eCtx.textBaseline = "middle";
        eCtx.textAlign = "center";
        eCtx.font = "400 22px " + FONT_FAMILY;
        eCtx.fillStyle = "#848882";
        eCtx.fillText("這一天目前沒有安排行程", MARGIN_X + CONTENT_W / 2, cursorY + padTop + headerH + emptyH / 2);
        eCtx.textAlign = "left";

        cursorY += emptyBlockH + 22;
        return;
      }

      var idx = 0;
      var isContinuation = false;
      while (idx < itemLayouts.length) {
        var firstItemH = itemLayouts[idx].height;
        var minNeeded = padTop + headerH + firstItemH + padBottom;
        if (cursorY + minNeeded > BOTTOM_LIMIT) {
          currentPage = newPageCanvas();
          pages.push(currentPage);
          cursorY = TOP_Y;
        }

        // 若這是新的一塊且整個天數在全新一頁放得下，但當前頁剩餘空間放不下全部，先換頁保持整天不拆散
        if (!isContinuation && cursorY > TOP_Y) {
          var fullItemsH = 0;
          for (var f = 0; f < itemLayouts.length; f++) {
            fullItemsH += itemLayouts[f].height + (f > 0 ? itemGap : 0);
          }
          var fullBlockH = padTop + headerH + fullItemsH + padBottom;
          if (cursorY + fullBlockH > BOTTOM_LIMIT && TOP_Y + fullBlockH <= BOTTOM_LIMIT) {
            currentPage = newPageCanvas();
            pages.push(currentPage);
            cursorY = TOP_Y;
          }
        }

        var availableForItems = BOTTOM_LIMIT - cursorY - padTop - headerH - padBottom;
        var slice = [];
        var usedItemsH = 0;
        while (idx < itemLayouts.length) {
          var nextH = itemLayouts[idx].height + (slice.length > 0 ? itemGap : 0);
          if (slice.length > 0 && usedItemsH + nextH > availableForItems) {
            break;
          }
          usedItemsH += nextH;
          slice.push(itemLayouts[idx]);
          idx += 1;
        }

        var blockH = padTop + headerH + usedItemsH + padBottom;
        var bCtx = currentPage.ctx;
        drawRoundedRect(bCtx, MARGIN_X, cursorY, CONTENT_W, blockH, 18);
        bCtx.fillStyle = options.isUnscheduled ? "#F8F4EC" : "#FCF9F3";
        bCtx.fill();
        bCtx.lineWidth = 2;
        bCtx.strokeStyle = options.isUnscheduled ? "#CFC5B2" : "#E2DACB";
        if (options.isUnscheduled) bCtx.setLineDash([8, 6]);
        bCtx.stroke();
        bCtx.setLineDash([]);

        var badgeLabel = isContinuation ? options.badge + "（續）" : options.badge;
        drawSectionHeader(bCtx, badgeLabel, options.dateText, options.isUnscheduled, MARGIN_X + cardPadX, cursorY + padTop);

        var iy = cursorY + padTop + headerH;
        for (var s = 0; s < slice.length; s++) {
          drawItemCard(bCtx, slice[s], MARGIN_X + cardPadX, iy, CONTENT_W - cardPadX * 2);
          iy += slice[s].height + itemGap;
        }

        cursorY += blockH + 22;
        isContinuation = true;
      }
    }

    function drawSectionHeader(hCtx, badgeText, dateLabel, isUnscheduled, x, y) {
      hCtx.textBaseline = "top";
      if (isUnscheduled) {
        hCtx.font = "700 28px " + FONT_FAMILY;
        hCtx.fillStyle = "#232931";
        hCtx.fillText(badgeText, x, y + 4);
        var titleW = hCtx.measureText(badgeText).width;
        if (dateLabel) {
          hCtx.font = "600 23px " + FONT_FAMILY;
          hCtx.fillStyle = "#586068";
          hCtx.fillText(dateLabel, x + titleW + 16, y + 7);
        }
      } else {
        hCtx.font = "700 23px " + FONT_FAMILY;
        var pillW = Math.ceil(hCtx.measureText(badgeText).width) + 32;
        drawRoundedRect(hCtx, x, y, pillW, 40, 10);
        hCtx.fillStyle = "#274463";
        hCtx.fill();
        hCtx.fillStyle = "#FAF8F4";
        hCtx.fillText(badgeText, x + 16, y + 8);
        if (dateLabel) {
          hCtx.font = "600 24px " + FONT_FAMILY;
          hCtx.fillStyle = "#586068";
          hCtx.fillText(dateLabel, x + pillW + 14, y + 7);
        }
      }
    }

    trip.days.forEach(function (day, index) {
      renderSectionBlock({
        badge: "Day " + (index + 1),
        dateText: getDayDateLabel(trip.startDate, index),
        items: day.items || [],
        isUnscheduled: false
      });
    });

    if (Array.isArray(trip.unscheduled) && trip.unscheduled.length > 0) {
      renderSectionBlock({
        badge: "待排區",
        dateText: "尚未決定哪一天",
        items: trip.unscheduled,
        isUnscheduled: true
      });
    }

    // 3. 在每頁底部加上頁碼與簡短標記
    var totalPages = pages.length;
    for (var pIdx = 0; pIdx < totalPages; pIdx++) {
      var fCtx = pages[pIdx].ctx;
      fCtx.font = "500 20px " + FONT_FAMILY;
      fCtx.fillStyle = "#848882";
      fCtx.textBaseline = "bottom";
      fCtx.textAlign = "center";
      fCtx.fillText(
        "Next Travel 行程表  ・  第 " + (pIdx + 1) + " / " + totalPages + " 頁",
        PAGE_W / 2,
        PAGE_H - 36
      );
      fCtx.textAlign = "left";
    }

    // 4. 打包成標準多頁 PDF 1.4（每頁嵌為清晰 JPEG）
    return buildPdfFromCanvases(pages.map(function (p) { return p.canvas; }), PAGE_W, PAGE_H);
  }

  function dataUrlToUint8Array(dataUrl) {
    var base64 = dataUrl.split(",")[1];
    var binary = atob(base64);
    var bytes = new Uint8Array(binary.length);
    for (var i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return bytes;
  }

  function buildPdfFromCanvases(canvases, imgW, imgH) {
    var encoder = new TextEncoder();
    var chunks = [];
    var byteLen = 0;

    function pushBytes(u8) {
      chunks.push(u8);
      byteLen += u8.length;
    }

    function pushText(str) {
      pushBytes(encoder.encode(str));
    }

    // PDF Header + binary marker
    pushText("%PDF-1.4\n%");
    pushBytes(new Uint8Array([0xE2, 0xE3, 0xCF, 0xD3, 0x0A]));

    var pageCount = canvases.length;
    var totalObjects = 2 + pageCount * 3;
    var offsets = new Array(totalObjects + 1);
    offsets[0] = 0;

    var kidsRefs = [];
    for (var i = 0; i < pageCount; i++) {
      kidsRefs.push((3 + i * 3) + " 0 R");
    }

    offsets[1] = byteLen;
    pushText("1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n");

    offsets[2] = byteLen;
    pushText("2 0 obj\n<< /Type /Pages /Kids [ " + kidsRefs.join(" ") + " ] /Count " + pageCount + " >>\nendobj\n");

    for (var p = 0; p < pageCount; p++) {
      var pageObjId = 3 + p * 3;
      var contentObjId = pageObjId + 1;
      var imgObjId = pageObjId + 2;

      var jpegDataUrl = canvases[p].toDataURL("image/jpeg", 0.9);
      var jpegBytes = dataUrlToUint8Array(jpegDataUrl);

      offsets[pageObjId] = byteLen;
      pushText(
        pageObjId + " 0 obj\n" +
        "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595.28 841.89] " +
        "/Resources << /XObject << /Im0 " + imgObjId + " 0 R >> >> " +
        "/Contents " + contentObjId + " 0 R >>\nendobj\n"
      );

      var contentStr = "q\n595.28 0 0 841.89 0 0 cm\n/Im0 Do\nQ\n";
      offsets[contentObjId] = byteLen;
      pushText(
        contentObjId + " 0 obj\n<< /Length " + contentStr.length + " >>\nstream\n" +
        contentStr +
        "endstream\nendobj\n"
      );

      offsets[imgObjId] = byteLen;
      pushText(
        imgObjId + " 0 obj\n" +
        "<< /Type /XObject /Subtype /Image /Width " + imgW + " /Height " + imgH +
        " /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length " + jpegBytes.length + " >>\nstream\n"
      );
      pushBytes(jpegBytes);
      pushText("\nendstream\nendobj\n");
    }

    var xrefOffset = byteLen;
    pushText("xref\n0 " + (totalObjects + 1) + "\n");
    pushText("0000000000 65535 f \n");
    for (var objIdx = 1; objIdx <= totalObjects; objIdx++) {
      var offStr = String(offsets[objIdx]).padStart(10, "0");
      pushText(offStr + " 00000 n \n");
    }

    pushText(
      "trailer\n<< /Size " + (totalObjects + 1) + " /Root 1 0 R >>\n" +
      "startxref\n" + xrefOffset + "\n%%EOF\n"
    );

    var finalBytes = new Uint8Array(byteLen);
    var pos = 0;
    for (var c = 0; c < chunks.length; c++) {
      finalBytes.set(chunks[c], pos);
      pos += chunks[c].length;
    }
    return finalBytes;
  }

  function showShareItineraryFeedback(message, type) {
    if (!message) {
      shareItineraryFeedback.hidden = true;
      shareItineraryFeedback.textContent = "";
      shareItineraryFeedback.className = "backup-feedback";
      return;
    }
    shareItineraryFeedback.textContent = message;
    shareItineraryFeedback.className = "backup-feedback";
    if (type === "success") {
      shareItineraryFeedback.classList.add("is-success");
    } else if (type === "error") {
      shareItineraryFeedback.classList.add("is-error");
    }
    shareItineraryFeedback.hidden = false;
  }

  function openShareItineraryModal() {
    var trip = getActiveTrip();
    if (!trip) return;

    var totalItems = trip.unscheduled.length;
    trip.days.forEach(function (d) {
      totalItems += d.items ? d.items.length : 0;
    });

    shareItineraryTripInfo.textContent =
      trip.name + "（" + formatDisplayDate(trip.startDate) + " ～ " + formatDisplayDate(trip.endDate) +
      "・共 " + trip.days.length + " 天、" + totalItems + " 筆行程）";
    showShareItineraryFeedback("", "");
    shareItineraryModalBackdrop.hidden = false;
  }

  function closeShareItineraryModal() {
    shareItineraryModalBackdrop.hidden = true;
    showShareItineraryFeedback("", "");
  }

  function handleExportCompanionItinerary(format) {
    var trip = getActiveTrip();
    if (!trip) return;

    var safeName = window.NextTravelStorage.sanitizeFilenamePart(trip.name, "旅程");
    var todayStr = formatDateInputValue(new Date());
    var isPdf = format === "pdf";
    var filename = "NextTravel_行程_" + safeName + "_" + todayStr + (isPdf ? ".pdf" : ".txt");
    var content;
    var mimeType;

    try {
      content = isPdf ? buildCompanionPdfBytes(trip) : buildCompanionTxt(trip);
      mimeType = isPdf ? "application/pdf" : "text/plain;charset=utf-8";
    } catch (err) {
      showShareItineraryFeedback("產生行程檔案時發生狀況，請改試純文字檔（.txt）。", "error");
      return;
    }

    shareOrDownloadFile(filename, content, mimeType)
      .then(function (outcome) {
        if (outcome === "cancelled") {
          showShareItineraryFeedback("", "");
          return;
        }
        var label = isPdf ? "排版行程單（.pdf）" : "純文字行程（.txt）";
        if (outcome === "shared") {
          showShareItineraryFeedback("已送出" + label + "，旅伴收到後點開就能閱讀。", "success");
        } else {
          showShareItineraryFeedback("已下載" + label + "（" + filename + "），可直接傳送給旅伴閱讀。", "success");
        }
      });
  }

  /* =========================================================
     階段五：御朱印 × 郵票圖示挑選與離線快取註冊
     ========================================================= */
  var ICON_CHOICE_STORAGE_KEY = "next_travel_icon_choice_v1";
  var ICON_META_MAP = {
    "icon-a": { name: "款式 A｜鳥居海景", file: "icons/icon-a-180.png" },
    "icon-b": { name: "款式 B｜海風電車", file: "icons/icon-b-180.png" },
    "icon-c": { name: "款式 C｜千鳥旭日", file: "icons/icon-c-180.png" },
    "icon-d": { name: "款式 D｜梅花朱印", file: "icons/icon-d-180.png" }
  };

  function getSavedIconChoice() {
    try {
      var saved = window.localStorage.getItem(ICON_CHOICE_STORAGE_KEY);
      if (saved && ICON_META_MAP[saved]) return saved;
    } catch (e) {
      // 忽略無痕模式讀取錯誤
    }
    return "icon-a";
  }

  function applyAppIconChoice(iconId, persist) {
    var safeId = ICON_META_MAP[iconId] ? iconId : "icon-a";
    var meta = ICON_META_MAP[safeId];

    if (appFaviconLink) appFaviconLink.setAttribute("href", meta.file);
    if (appleTouchIconLink) appleTouchIconLink.setAttribute("href", meta.file);

    iconOptionCards.forEach(function (card) {
      var isSelected = card.getAttribute("data-icon-id") === safeId;
      card.classList.toggle("is-selected", isSelected);
      card.setAttribute("aria-pressed", isSelected ? "true" : "false");
    });

    if (iconChoiceStatus) {
      iconChoiceStatus.textContent = "目前已選擇「" + meta.name + "」作為桌面圖示。";
    }

    if (persist) {
      try {
        window.localStorage.setItem(ICON_CHOICE_STORAGE_KEY, safeId);
      } catch (e) {
        // 忽略儲存空間寫入限制
      }
    }
  }

  function openIconGuideModal() {
    applyAppIconChoice(getSavedIconChoice(), false);
    iconGuideModalBackdrop.hidden = false;
  }

  function closeIconGuideModal() {
    iconGuideModalBackdrop.hidden = true;
  }

  function registerOfflineServiceWorker() {
    if (!("serviceWorker" in navigator)) return;
    var isSupportedOrigin =
      window.location.protocol === "https:" ||
      window.location.hostname === "localhost" ||
      window.location.hostname === "127.0.0.1";
    if (!isSupportedOrigin) return;

    window.addEventListener("load", function () {
      navigator.serviceWorker.register("./sw.js").catch(function () {
        // 本機或未支援離線快取的環境下安靜略過
      });
    });
  }

  /* =========================================================
     事件綁定與初始化
     ========================================================= */
  function bindEvents() {
    // 第一層事件
    addTripBtn.addEventListener("click", openAddTripModal);
    emptyAddBtn.addEventListener("click", openAddTripModal);
    openIconGuideBtn.addEventListener("click", openIconGuideModal);
    openBackupModalBtn.addEventListener("click", openBackupModal);

    // 圖示挑選與安裝說明視窗事件
    closeIconGuideBtn.addEventListener("click", closeIconGuideModal);
    iconGuideModalBackdrop.addEventListener("click", function (event) {
      if (event.target === iconGuideModalBackdrop) closeIconGuideModal();
    });
    iconOptionCards.forEach(function (card) {
      card.addEventListener("click", function () {
        applyAppIconChoice(card.getAttribute("data-icon-id"), true);
      });
    });

    // 離線備份與還原視窗事件
    closeBackupModalBtn.addEventListener("click", closeBackupModal);
    backupModalBackdrop.addEventListener("click", function (event) {
      if (event.target === backupModalBackdrop) closeBackupModal();
    });
    exportAllBackupBtn.addEventListener("click", handleExportAllBackup);
    importAllBackupBtn.addEventListener("click", function () {
      triggerBackupFilePicker("all");
    });
    importSingleBackupBtn.addEventListener("click", function () {
      triggerBackupFilePicker("single");
    });
    backupFileInput.addEventListener("change", handleBackupFileSelected);

    // 全部備份還原方式選擇視窗事件
    closeRestoreChoiceBtn.addEventListener("click", closeRestoreChoiceModal);
    cancelRestoreChoiceBtn.addEventListener("click", closeRestoreChoiceModal);
    restoreChoiceModalBackdrop.addEventListener("click", function (event) {
      if (event.target === restoreChoiceModalBackdrop) closeRestoreChoiceModal();
    });
    restoreMergeBtn.addEventListener("click", function () {
      if (!state.pendingBackupData) return;
      executeAllTripsRestore(state.pendingBackupData, "merge");
    });
    restoreReplaceBtn.addEventListener("click", function () {
      if (!state.pendingBackupData) return;
      var backupToUse = state.pendingBackupData;
      closeRestoreChoiceModal();
      openConfirmModal({
        badge: "覆蓋確認提醒",
        title: "確定要用備份檔取代全部旅程嗎？",
        desc:
          "目前裝置內的 " + state.trips.length + " 趟旅程將會被這份備份檔的 " +
          backupToUse.tripCount + " 趟旅程完整取代，建議確認無誤再進行。",
        confirmLabel: "確定取代還原",
        onConfirm: function () {
          executeAllTripsRestore(backupToUse, "replace");
        }
      });
    });

    closeTripModalBtn.addEventListener("click", closeTripModal);
    cancelTripBtn.addEventListener("click", closeTripModal);
    tripModalBackdrop.addEventListener("click", function (event) {
      if (event.target === tripModalBackdrop) closeTripModal();
    });

    tripStartInput.addEventListener("change", handleStartDateChange);
    tripForm.addEventListener("submit", handleTripFormSubmit);

    // 第二層事件
    backToOverviewBtn.addEventListener("click", backToOverview);

    detailTabBtns.forEach(function (btn) {
      btn.addEventListener("click", function () {
        switchDetailTab(btn.getAttribute("data-tab"));
      });
    });

    addUnscheduledItemBtn.addEventListener("click", function () {
      openAddItemModal("unscheduled");
    });

    openShareItineraryBtn.addEventListener("click", openShareItineraryModal);
    closeShareItineraryBtn.addEventListener("click", closeShareItineraryModal);
    shareItineraryModalBackdrop.addEventListener("click", function (event) {
      if (event.target === shareItineraryModalBackdrop) closeShareItineraryModal();
    });
    exportSharePdfBtn.addEventListener("click", function () {
      handleExportCompanionItinerary("pdf");
    });
    exportShareTxtBtn.addEventListener("click", function () {
      handleExportCompanionItinerary("txt");
    });

    quickAddItemBtn.addEventListener("click", function () {
      var trip = getActiveTrip();
      if (!trip) return;

      if (state.activeTab === "shopping") {
        openAddShoppingModal();
      } else if (state.activeTab === "packing") {
        openAddPackingModal();
      } else {
        var defaultTarget = trip.days.length > 0 ? trip.days[0].id : "unscheduled";
        openAddItemModal(defaultTarget);
      }
    });

    addDayBtn.addEventListener("click", handleAddDay);
    addPackingGroupBtn.addEventListener("click", openAddPackingGroupModal);

    // 單筆行程表單事件
    itemTimeInput.addEventListener("input", syncClearTimeBtn);
    itemTimeInput.addEventListener("change", syncClearTimeBtn);
    itemTimeInput.addEventListener("blur", function () {
      itemTimeInput.value = normalizeTimeInput(itemTimeInput.value);
      syncClearTimeBtn();
    });
    clearItemTimeBtn.addEventListener("click", function () {
      itemTimeInput.value = "";
      syncClearTimeBtn();
    });

    closeItemModalBtn.addEventListener("click", closeItemModal);
    cancelItemBtn.addEventListener("click", closeItemModal);
    itemModalBackdrop.addEventListener("click", function (event) {
      if (event.target === itemModalBackdrop) closeItemModal();
    });
    itemForm.addEventListener("submit", handleItemFormSubmit);

    // 移動行程視窗事件
    closeMoveModalBtn.addEventListener("click", closeMoveModal);
    moveModalBackdrop.addEventListener("click", function (event) {
      if (event.target === moveModalBackdrop) closeMoveModal();
    });

    // 採買清單表單與照片檢視事件
    shoppingCurrencySelect.addEventListener("change", syncShoppingActualSection);
    shoppingBoughtCheckbox.addEventListener("change", syncShoppingActualSection);
    pickShoppingPhotoBtn.addEventListener("click", function () {
      shoppingPhotoInput.click();
    });
    shoppingPhotoInput.addEventListener("change", handleShoppingPhotoSelected);
    removeShoppingPhotoBtn.addEventListener("click", function () {
      state.shoppingPhotoDraft = "";
      shoppingPhotoInput.value = "";
      syncShoppingPhotoPreview("");
    });
    closeShoppingModalBtn.addEventListener("click", closeShoppingModal);
    cancelShoppingBtn.addEventListener("click", closeShoppingModal);
    shoppingModalBackdrop.addEventListener("click", function (event) {
      if (event.target === shoppingModalBackdrop) closeShoppingModal();
    });
    shoppingForm.addEventListener("submit", handleShoppingFormSubmit);

    closePhotoViewerBtn.addEventListener("click", closePhotoViewer);
    photoViewerBackdrop.addEventListener("click", function (event) {
      if (event.target === photoViewerBackdrop) closePhotoViewer();
    });

    // 準備物品與行李分類表單事件
    closePackingModalBtn.addEventListener("click", closePackingModal);
    cancelPackingBtn.addEventListener("click", closePackingModal);
    packingModalBackdrop.addEventListener("click", function (event) {
      if (event.target === packingModalBackdrop) closePackingModal();
    });
    packingForm.addEventListener("submit", handlePackingFormSubmit);

    closePackingGroupModalBtn.addEventListener("click", closePackingGroupModal);
    cancelPackingGroupBtn.addEventListener("click", closePackingGroupModal);
    packingGroupModalBackdrop.addEventListener("click", function (event) {
      if (event.target === packingGroupModalBackdrop) closePackingGroupModal();
    });
    packingGroupForm.addEventListener("submit", handlePackingGroupFormSubmit);

    // 共用確認視窗事件
    cancelConfirmBtn.addEventListener("click", closeConfirmModal);
    acceptConfirmBtn.addEventListener("click", function () {
      var fn = state.pendingConfirmAction;
      closeConfirmModal();
      if (typeof fn === "function") fn();
    });
    confirmModalBackdrop.addEventListener("click", function (event) {
      if (event.target === confirmModalBackdrop) closeConfirmModal();
    });

    document.addEventListener("keydown", function (event) {
      if (event.key !== "Escape") return;
      if (dragState) {
        cleanupDrag();
      } else if (!photoViewerBackdrop.hidden) {
        closePhotoViewer();
      } else if (!confirmModalBackdrop.hidden) {
        closeConfirmModal();
      } else if (!restoreChoiceModalBackdrop.hidden) {
        closeRestoreChoiceModal();
      } else if (!backupModalBackdrop.hidden) {
        closeBackupModal();
      } else if (!iconGuideModalBackdrop.hidden) {
        closeIconGuideModal();
      } else if (!shareItineraryModalBackdrop.hidden) {
        closeShareItineraryModal();
      } else if (!moveModalBackdrop.hidden) {
        closeMoveModal();
      } else if (!shoppingModalBackdrop.hidden) {
        closeShoppingModal();
      } else if (!packingGroupModalBackdrop.hidden) {
        closePackingGroupModal();
      } else if (!packingModalBackdrop.hidden) {
        closePackingModal();
      } else if (!itemModalBackdrop.hidden) {
        closeItemModal();
      } else if (!tripModalBackdrop.hidden) {
        closeTripModal();
      }
    });
  }

  function init() {
    bindEvents();
    applyAppIconChoice(getSavedIconChoice(), false);
    registerOfflineServiceWorker();

    var loaded = window.NextTravelStorage.getTrips();
    if (!loaded.ok) {
      showStorageNotice(loaded.error);
    } else {
      showStorageNotice("");
    }

    state.trips = loaded.store.trips;
    renderTrips();
  }

  init();
})();

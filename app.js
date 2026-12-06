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
  var packingListEl = document.getElementById("packingListEl");
  var packingEmptyEl = document.getElementById("packingEmptyEl");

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
  var packingNameInput = document.getElementById("packingNameInput");
  var packingFormError = document.getElementById("packingFormError");
  var savePackingBtn = document.getElementById("savePackingBtn");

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
  var exportShareHtmlBtn = document.getElementById("exportShareHtmlBtn");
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

      var header = document.createElement("div");
      header.className = "block-header";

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

      header.appendChild(titleGroup);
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
      boughtCount === 0 ? "勾選「已買」後自動計算" : "已買品項尚未填寫金額",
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

      var checkBtn = document.createElement("button");
      checkBtn.type = "button";
      checkBtn.className = "check-toggle-btn" + (item.bought ? " is-checked" : "");
      checkBtn.setAttribute("aria-pressed", item.bought ? "true" : "false");
      checkBtn.setAttribute("aria-label", item.bought ? "標記為未買：" + item.name : "標記為已買：" + item.name);
      checkBtn.textContent = item.bought ? "✓" : "";
      checkBtn.addEventListener("click", function () {
        var res = window.NextTravelStorage.toggleShoppingBought(trip.id, item.id);
        if (!res.ok) {
          showDetailNotice(res.error || "更新狀態失敗。");
          return;
        }
        state.trips = res.trips;
        renderTripDetail();
      });

      var main = document.createElement("div");
      main.className = "shopping-item-main";

      var contentRow = document.createElement("div");
      contentRow.className = "shopping-item-content-row";

      var textCol = document.createElement("div");
      textCol.className = "shopping-item-text";

      var title = document.createElement("h3");
      title.className = "shopping-item-title";
      title.textContent = item.name;
      textCol.appendChild(title);

      if (item.store) {
        var storeP = document.createElement("p");
        storeP.className = "shopping-item-store";
        storeP.textContent = "購買地點：" + item.store;
        textCol.appendChild(storeP);
      }

      var hasBudget = typeof item.budgetAmount === "number" && isFinite(item.budgetAmount);
      var hasCustomActual = typeof item.actualAmount === "number" && isFinite(item.actualAmount);
      var code = item.currency || "JPY";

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

      contentRow.appendChild(textCol);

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
        contentRow.appendChild(thumbBtn);
      }

      main.appendChild(contentRow);

      var actionRow = document.createElement("div");
      actionRow.className = "itinerary-item-actions";

      var editBtn = document.createElement("button");
      editBtn.type = "button";
      editBtn.className = "item-mini-btn";
      editBtn.textContent = "編輯";
      editBtn.addEventListener("click", function () {
        openEditShoppingModal(item);
      });

      var delBtn = document.createElement("button");
      delBtn.type = "button";
      delBtn.className = "item-mini-btn item-mini-btn-delete";
      delBtn.textContent = "刪除";
      delBtn.addEventListener("click", function () {
        requestDeleteShoppingItem(item);
      });

      actionRow.appendChild(editBtn);
      actionRow.appendChild(delBtn);
      main.appendChild(actionRow);

      li.appendChild(handle);
      li.appendChild(checkBtn);
      li.appendChild(main);
      shoppingListEl.appendChild(li);
    });
  }

  /* =========================================================
     第二層「準備物品」渲染
     ========================================================= */
  function renderPackingTab(trip) {
    var list = Array.isArray(trip.packingList) ? trip.packingList : [];
    var packedCount = list.filter(function (x) { return x.packed; }).length;
    packingProgressText.textContent = "已準備 " + packedCount + " / " + list.length + " 項";

    packingListEl.innerHTML = "";
    if (list.length === 0) {
      packingListEl.hidden = true;
      packingEmptyEl.hidden = false;
      return;
    }

    packingListEl.hidden = false;
    packingEmptyEl.hidden = true;

    list.forEach(function (item) {
      var li = document.createElement("li");
      li.className = "packing-item";
      if (item.packed) li.classList.add("is-checked");
      li.setAttribute("data-item-id", item.id);

      var handle = createDragHandle(
        "按住拖曳調整「" + item.name + "」的順序",
        function (event) {
          startPointerDrag(event, {
            mode: "packing",
            item: item,
            itemEl: li,
            fromContainerId: "packing"
          });
        }
      );

      var checkBtn = document.createElement("button");
      checkBtn.type = "button";
      checkBtn.className = "check-toggle-btn" + (item.packed ? " is-checked" : "");
      checkBtn.setAttribute("aria-pressed", item.packed ? "true" : "false");
      checkBtn.setAttribute("aria-label", item.packed ? "標記為未準備：" + item.name : "標記為已準備：" + item.name);
      checkBtn.textContent = item.packed ? "✓" : "";
      checkBtn.addEventListener("click", function () {
        var res = window.NextTravelStorage.togglePackingPacked(trip.id, item.id);
        if (!res.ok) {
          showDetailNotice(res.error || "更新狀態失敗。");
          return;
        }
        state.trips = res.trips;
        renderTripDetail();
      });

      var nameSpan = document.createElement("span");
      nameSpan.className = "packing-item-name";
      nameSpan.textContent = item.name;

      var actions = document.createElement("div");
      actions.className = "packing-item-actions";

      var editBtn = document.createElement("button");
      editBtn.type = "button";
      editBtn.className = "item-mini-btn";
      editBtn.textContent = "編輯";
      editBtn.addEventListener("click", function () {
        openEditPackingModal(item);
      });

      var delBtn = document.createElement("button");
      delBtn.type = "button";
      delBtn.className = "item-mini-btn item-mini-btn-delete";
      delBtn.textContent = "刪除";
      delBtn.addEventListener("click", function () {
        requestDeletePackingItem(item);
      });

      actions.appendChild(editBtn);
      actions.appendChild(delBtn);

      li.appendChild(handle);
      li.appendChild(checkBtn);
      li.appendChild(nameSpan);
      li.appendChild(actions);
      packingListEl.appendChild(li);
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
     觸控與滑鼠友善的拖曳排序（Pointer Events：支援行程／採買／準備物品）
     ========================================================= */
  var dragState = null;

  function startPointerDrag(event, options) {
    if (event.button && event.button !== 0) return;

    event.preventDefault();
    var rect = options.itemEl.getBoundingClientRect();

    dragState = {
      mode: options.mode,
      item: options.item,
      itemEl: options.itemEl,
      fromContainerId: options.fromContainerId,
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      offsetX: event.clientX - rect.left,
      offsetY: event.clientY - rect.top,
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

  function activateDragVisuals(clientX, clientY) {
    dragState.active = true;

    var ghost = dragState.itemEl.cloneNode(true);
    ghost.classList.add("drag-ghost");
    ghost.style.width = dragState.cardWidth + "px";
    ghost.style.left = (clientX - dragState.offsetX) + "px";
    ghost.style.top = (clientY - dragState.offsetY) + "px";
    document.body.appendChild(ghost);

    var indicator = document.createElement("div");
    indicator.className = "drop-indicator";

    dragState.ghostEl = ghost;
    dragState.indicatorEl = indicator;
    dragState.itemEl.classList.add("is-drag-source");
  }

  function updateDropTarget(clientX, clientY) {
    var zones;
    var cardSelector;

    if (dragState.mode === "itinerary") {
      zones = document.querySelectorAll("[data-drop-container]");
      cardSelector = ".itinerary-item";
    } else if (dragState.mode === "shopping") {
      zones = document.querySelectorAll('[data-drop-mode="shopping"]');
      cardSelector = ".shopping-item";
    } else {
      zones = document.querySelectorAll('[data-drop-mode="packing"]');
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

    dragState.targetContainerId = dragState.mode === "itinerary"
      ? matchedZone.getAttribute("data-drop-container")
      : dragState.mode;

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
    if (mode === "itinerary") {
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
      result = window.NextTravelStorage.reorderPackingItem(
        state.activeTripId,
        itemId,
        targetIndex
      );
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
     第二層「準備物品」表單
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

  function openAddPackingModal() {
    var trip = getActiveTrip();
    if (!trip) return;

    state.editingPackingId = null;
    packingModalTitle.textContent = "新增準備物品";
    savePackingBtn.textContent = "儲存物品";
    packingNameInput.value = "";
    showPackingFormError("");

    packingModalBackdrop.hidden = false;
    setTimeout(function () { packingNameInput.focus(); }, 30);
  }

  function openEditPackingModal(item) {
    state.editingPackingId = item.id;
    packingModalTitle.textContent = "編輯準備物品";
    savePackingBtn.textContent = "儲存變更";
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

    var name = packingNameInput.value.trim();
    if (!name) {
      showPackingFormError("請填寫物品名稱。");
      packingNameInput.focus();
      return;
    }

    var result = state.editingPackingId
      ? window.NextTravelStorage.updatePackingItem(trip.id, state.editingPackingId, { name: name })
      : window.NextTravelStorage.addPackingItem(trip.id, { name: name });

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

  function buildCompanionHtml(trip) {
    var daysHtml = trip.days.map(function (day, index) {
      var dayLabel = "Day " + (index + 1);
      var dateLabel = getDayDateLabel(trip.startDate, index);
      var itemsHtml = "";

      if (!day.items || day.items.length === 0) {
        itemsHtml = '<p class="empty-slot">這一天目前沒有安排行程</p>';
      } else {
        itemsHtml = '<ul class="item-list">' + day.items.map(function (item) {
          var timeHtml = item.time
            ? '<span class="time-tag">' + escapeHtml(item.time) + "</span>"
            : "";
          var noteHtml = item.note
            ? '<p class="item-note">－ ' + escapeHtml(item.note) + "</p>"
            : "";
          return (
            '<li class="item-card">' +
              '<div class="item-top">' + timeHtml + '<span class="item-loc">' + escapeHtml(item.location) + "</span></div>" +
              noteHtml +
            "</li>"
          );
        }).join("") + "</ul>";
      }

      return (
        '<section class="day-card">' +
          '<div class="day-header"><span class="day-pill">' + escapeHtml(dayLabel) + '</span><span class="day-date">' + escapeHtml(dateLabel) + "</span></div>" +
          itemsHtml +
        "</section>"
      );
    }).join("");

    var unscheduledHtml = "";
    if (Array.isArray(trip.unscheduled) && trip.unscheduled.length > 0) {
      unscheduledHtml =
        '<section class="day-card unscheduled-card">' +
          '<div class="day-header"><span class="unscheduled-title">待排區</span><span class="day-date">尚未決定哪一天</span></div>' +
          '<ul class="item-list">' +
          trip.unscheduled.map(function (item) {
            var timeHtml = item.time
              ? '<span class="time-tag">' + escapeHtml(item.time) + "</span>"
              : "";
            var noteHtml = item.note
              ? '<p class="item-note">－ ' + escapeHtml(item.note) + "</p>"
              : "";
            return (
              '<li class="item-card">' +
                '<div class="item-top">' + timeHtml + '<span class="item-loc">' + escapeHtml(item.location) + "</span></div>" +
                noteHtml +
              "</li>"
            );
          }).join("") +
          "</ul>" +
        "</section>";
    }

    var metaRows = "";
    if (trip.destination) {
      metaRows += '<p class="trip-meta"><strong>目的地：</strong>' + escapeHtml(trip.destination) + "</p>";
    }
    if (trip.note) {
      metaRows += '<p class="trip-meta">－ ' + escapeHtml(trip.note) + "</p>";
    }

    return (
      "<!DOCTYPE html>\n" +
      '<html lang="zh-Hant">\n<head>\n' +
      '  <meta charset="UTF-8">\n' +
      '  <meta name="viewport" content="width=device-width, initial-scale=1.0">\n' +
      "  <title>" + escapeHtml(trip.name) + " — 行程表</title>\n" +
      "  <style>\n" +
      "    * { box-sizing: border-box; }\n" +
      '    body { margin: 0; padding: 20px 16px 36px; background: #F5F1E8; color: #232931; font-family: "Hiragino Sans", "PingFang TC", "Noto Sans TC", "Microsoft JhengHei", sans-serif; line-height: 1.6; }\n' +
      "    .sheet { max-width: 620px; margin: 0 auto; }\n" +
      "    .hero { background: #FCF9F3; border: 1px solid #E2DACB; border-left: 4px solid #274463; border-radius: 14px; padding: 18px 16px; margin-bottom: 18px; }\n" +
      "    .kicker { font-size: 12px; letter-spacing: 0.12em; color: #274463; font-weight: 600; }\n" +
      "    h1 { margin: 4px 0 6px; font-size: 22px; line-height: 1.3; }\n" +
      "    .dates { margin: 0; font-size: 14px; color: #586068; font-weight: 600; }\n" +
      "    .trip-meta { margin: 8px 0 0; font-size: 14px; color: #586068; white-space: pre-wrap; }\n" +
      "    .day-card { background: #FCF9F3; border: 1px solid #E2DACB; border-radius: 14px; padding: 15px 14px; margin-bottom: 14px; }\n" +
      "    .unscheduled-card { background: #F8F4EC; border-style: dashed; border-color: #CFC5B2; }\n" +
      "    .day-header { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; margin-bottom: 12px; }\n" +
      "    .day-pill { display: inline-block; padding: 3px 10px; border-radius: 7px; background: #274463; color: #FAF8F4; font-size: 13px; font-weight: 700; }\n" +
      "    .unscheduled-title { font-size: 16px; font-weight: 700; color: #232931; }\n" +
      "    .day-date { font-size: 14px; font-weight: 600; color: #586068; }\n" +
      "    .item-list { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 9px; }\n" +
      "    .item-card { background: #FFFFFF; border: 1px solid #E2DACB; border-radius: 10px; padding: 10px 12px; }\n" +
      "    .item-top { display: flex; align-items: baseline; flex-wrap: wrap; gap: 8px; }\n" +
      "    .time-tag { display: inline-block; padding: 2px 8px; border-radius: 6px; background: #E7EEF4; color: #274463; font-size: 12px; font-weight: 700; }\n" +
      "    .time-unset { background: #F5F1E8; color: #848882; font-weight: 500; }\n" +
      "    .item-loc { font-size: 16px; font-weight: 700; color: #232931; word-break: break-word; }\n" +
      "    .item-note { margin: 6px 0 0; font-size: 13.5px; color: #586068; white-space: pre-wrap; word-break: break-word; }\n" +
      "    .empty-slot { margin: 0; padding: 12px; border: 1px dashed #E2DACB; border-radius: 9px; text-align: center; font-size: 13px; color: #848882; }\n" +
      "    .foot { margin-top: 20px; text-align: center; font-size: 12px; color: #848882; }\n" +
      "    @media print { body { background: #FFFFFF; padding: 0; } .day-card { break-inside: avoid; } }\n" +
      "  </style>\n" +
      "</head>\n<body>\n  <main class=\"sheet\">\n" +
      '    <header class="hero">\n' +
      '      <div class="kicker">Next Travel 行程分享</div>\n' +
      "      <h1>" + escapeHtml(trip.name) + "</h1>\n" +
      '      <p class="dates">' + escapeHtml(formatDisplayDate(trip.startDate) + " ～ " + formatDisplayDate(trip.endDate)) + "</p>\n" +
      (metaRows ? "      " + metaRows + "\n" : "") +
      "    </header>\n" +
      "    " + daysHtml + "\n" +
      (unscheduledHtml ? "    " + unscheduledHtml + "\n" : "") +
      '    <p class="foot">離線行程表・用手機瀏覽器或檔案即可閱讀</p>\n' +
      "  </main>\n</body>\n</html>"
    );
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
    var isHtml = format === "html";
    var filename = "NextTravel_行程_" + safeName + "_" + todayStr + (isHtml ? ".html" : ".txt");
    var content = isHtml ? buildCompanionHtml(trip) : buildCompanionTxt(trip);
    var mimeType = isHtml ? "text/html;charset=utf-8" : "text/plain;charset=utf-8";

    shareOrDownloadFile(filename, content, mimeType)
      .then(function (outcome) {
        if (outcome === "cancelled") {
          showShareItineraryFeedback("", "");
          return;
        }
        var label = isHtml ? "排版行程單（.html）" : "純文字行程（.txt）";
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
    exportShareHtmlBtn.addEventListener("click", function () {
      handleExportCompanionItinerary("html");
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

    // 準備物品表單事件
    closePackingModalBtn.addEventListener("click", closePackingModal);
    cancelPackingBtn.addEventListener("click", closePackingModal);
    packingModalBackdrop.addEventListener("click", function (event) {
      if (event.target === packingModalBackdrop) closePackingModal();
    });
    packingForm.addEventListener("submit", handlePackingFormSubmit);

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

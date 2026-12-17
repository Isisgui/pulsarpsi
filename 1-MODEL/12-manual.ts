import type { MODEL } from "./index.ts";

export type MANUAL = {
  PROCEDURE: (layer: MODEL["PROCEDURE"]) => {
    test: {
      runTest(): Promise<{
        logEveryAssertion: boolean;
        logScore: boolean;
        logSkippedTests: boolean;
        celebrateWhenAllPassed: boolean;
        notCelebrateWhenSomeFailed: boolean;
        notCelebrateWhenNothingRan: boolean;
        runMethodsInOrder: boolean;
        failNonBooleanAssertion: boolean;
        rejectInvalidTest: boolean;
      }>;
    };
    conversion: {
      argsToJson(): Promise<{
        getValidConversion: boolean;
        getVerbatimValues: boolean;
        getItemList: boolean;
        readDashPrefixedItemAsKey: boolean;
        readQuotedDashTextAsValue: boolean;
        readQuotedQuoteTextAsValue: boolean;
        acceptGivenKeys: boolean;
        rejectUnknownKey: boolean;
        rejectValueWithoutKey: boolean;
        rejectNonTextArgs: boolean;
        rejectNonTextKeys: boolean;
      }>;
      textToTerminal(): Promise<{
        removeControlCharacters: boolean;
        keepLineBreaksAndTabs: boolean;
        rejectNonText: boolean;
      }>;
      textToTitle(): Promise<{
        raiseFirstLetter: boolean;
        readEmptyText: boolean;
        rejectNonText: boolean;
      }>;
      textToPhone(): Promise<{
        formatMobile: boolean;
        formatLandline: boolean;
        formatWhileTyping: boolean;
        dropExtraDigits: boolean;
        rejectNonText: boolean;
      }>;
      timeToDay(): Promise<{
        convertLocalDay: boolean;
        rejectInvalidTime: boolean;
      }>;
      dayToWeekday(): Promise<{ countFromSunday: boolean }>;
      dayToText(): Promise<{
        writeMonthAndYear: boolean;
        writeWeekday: boolean;
        writeDate: boolean;
        writeFullDate: boolean;
        rejectUnknownFormat: boolean;
      }>;
      moveDay(): Promise<{
        moveForward: boolean;
        moveBack: boolean;
        rejectInvalidDay: boolean;
        rejectPartOfDay: boolean;
      }>;
      moveMonth(): Promise<{
        getFirstDay: boolean;
        moveForward: boolean;
        moveBack: boolean;
        rejectPartOfMonth: boolean;
      }>;
      timeToZone(): Promise<{
        showTimeOfZone: boolean;
        rejectInvalidTime: boolean;
      }>;
      zoneToTime(): Promise<{
        readTimeOfZone: boolean;
        roundTripOldDate: boolean;
        rejectInvalidDate: boolean;
      }>;
    };
  };
  INSTRUMENT: (
    layer: MODEL["INSTRUMENT"],
    dependency: { PROCEDURE: MODEL["PROCEDURE"] },
  ) => {
    memory: {
      setMemory(): Promise<{
        setItems: boolean;
        returnCopy: boolean;
        deleteAllItems: boolean;
      }>;
      getMemory(): Promise<{
        getItems: boolean;
        returnCopy: boolean;
        readMissingTypeAsEmpty: boolean;
      }>;
      setContext(): Promise<{
        setContext: boolean;
        returnContext: boolean;
        rejectInvalidContext: boolean;
      }>;
      getContext(): Promise<{ getContext: boolean; crashWhenNotSet: boolean }>;
    };
    timer: {
      setTime(): Promise<{
        setTime: boolean;
        keepTimeRunning: boolean;
        resetToRealTime: boolean;
        giveComputerTimeOutsideTests: boolean;
        rejectOutsideTests: boolean;
        rejectInvalidTime: boolean;
      }>;
      getTime(): Promise<{ getRealTimeByDefault: boolean }>;
      setTimer(): Promise<{
        returnTimer: boolean;
        fireAtTime: boolean;
        notFireBeforeTime: boolean;
        firePastTimeAtOnce: boolean;
        rejectTimeBeyondLongestTimeout: boolean;
        rejectInvalidTime: boolean;
        rejectMissingCallback: boolean;
      }>;
      clearTimer(): Promise<{
        missTimer: boolean;
        rejectInvalidTimer: boolean;
      }>;
    };
    script: {
      createSheet(): Promise<{
        createEmptySheet: boolean;
        rejectMissingName: boolean;
      }>;
      addRow(): Promise<{
        convertDayAndTime: boolean;
        convertNumber: boolean;
        convertFormula: boolean;
        keepQuotedText: boolean;
        keepTextColumns: boolean;
        keepGivenSheet: boolean;
        rejectInvalidValues: boolean;
      }>;
      openSheet(): Promise<{
        formatColumnsAsText: boolean;
        appendRow: boolean;
        countRows: boolean;
        fillShortRows: boolean;
      }>;
      startScript(): Promise<{
        runCode: boolean;
        startWithoutSheets: boolean;
        showTestResult: boolean;
        showTestProblem: boolean;
        surviveMissingEvent: boolean;
      }>;
      setupScript(): Promise<{
        createSheets: boolean;
        addExampleHours: boolean;
        repeatWithoutDuplicates: boolean;
      }>;
      getScript(): Promise<{
        createSheetsOnFirstVisit: boolean;
        keepFilledSheets: boolean;
        followWeek: boolean;
        requireNotice: boolean;
        stayBetweenTodayAndLimit: boolean;
        filterByRange: boolean;
        ignoreInvalidRange: boolean;
        ignoreComputerTimeZone: boolean;
        readSheetTimeZone: boolean;
        closeBlockedDay: boolean;
        closeBlockedTime: boolean;
        readManyFormats: boolean;
        joinRepeatedWeekday: boolean;
        getHealth: boolean;
        hidePersonalDataInHealth: boolean;
        reportMissingHours: boolean;
        reportMissingSpreadsheet: boolean;
        rejectUnknownAction: boolean;
      }>;
      postScript(): Promise<{
        saveBooking: boolean;
        mailOwner: boolean;
        keepPendingTimeFree: boolean;
        acceptRivalAndWarnOwner: boolean;
        keepUnconfirmedTimeFree: boolean;
        closeConfirmedTime: boolean;
        readConvertedDayAndTime: boolean;
        rejectUnavailableTime: boolean;
        rejectInvalidBooking: boolean;
        rejectMalformedRequest: boolean;
        ignoreRobot: boolean;
        saveFormulaAsText: boolean;
        removeControlCharacters: boolean;
        reviewRepeatedContact: boolean;
        hideReviewFromVisitor: boolean;
        ignorePastBookings: boolean;
        limitBookingsPerHour: boolean;
        refuseWhenBusy: boolean;
        keepBookingWhenMailFails: boolean;
        hideInternalErrors: boolean;
      }>;
      getVersion(): Promise<{ getVersion: boolean }>;
    };
    backend: {
      getFreePort(): Promise<{
        getFreePort: boolean;
        skipUsedPort: boolean;
        rejectInvalidPort: boolean;
      }>;
      startBackend(): Promise<{
        answerRequests: boolean;
        setupSpreadsheet: boolean;
        allowOtherPorts: boolean;
        waitLatency: boolean;
        refuseOtherRequests: boolean;
        rejectUsedPort: boolean;
      }>;
      requestBackend(): Promise<{
        sendQuery: boolean;
        sendBodyWithoutPreflight: boolean;
        passServerError: boolean;
        explainPage: boolean;
        rejectEmptyAnswer: boolean;
        explainHttpError: boolean;
        explainNetworkError: boolean;
        giveUpAfterTimeout: boolean;
        refuseOtherServers: boolean;
        refuseMissingServer: boolean;
        acceptLocalServerOnLocalPage: boolean;
        rejectInvalidMethod: boolean;
      }>;
    };
  };
  COMPONENT: (
    layer: MODEL["COMPONENT"],
    dependency: {
      PROCEDURE: MODEL["PROCEDURE"];
      INSTRUMENT: MODEL["INSTRUMENT"];
    },
  ) => {
    practice: {
      getPractice(): Promise<{
        getPractice: boolean;
        showSameDaysAsScript: boolean;
        writeWhatsappInDigits: boolean;
      }>;
    };
    day: {
      updateDay(): Promise<{ returnDays: boolean; replaceDays: boolean }>;
      getDay(): Promise<{
        getAllDaysByDefault: boolean;
        getGivenDays: boolean;
        ignoreMissingDay: boolean;
      }>;
    };
    calendar: {
      updateCalendar(): Promise<{
        updateCalendar: boolean;
        returnCalendar: boolean;
      }>;
      getCalendar(): Promise<{
        startInCurrentMonth: boolean;
        startWithoutSelection: boolean;
      }>;
    };
    booking: {
      createBooking(): Promise<{
        createEmptyBooking: boolean;
        bookOnline: boolean;
      }>;
      getProblem(): Promise<{
        acceptValidBooking: boolean;
        findProblemOfEachField: boolean;
        followFormOrder: boolean;
        explainProblem: boolean;
      }>;
    };
    star: {
      createStar(): Promise<{
        fillArea: boolean;
        limitQuantity: boolean;
        stayInsideArea: boolean;
        sparkleOnlyWhenNear: boolean;
      }>;
      createShootingStar(): Promise<{
        startAtTop: boolean;
        flyTowardsCenter: boolean;
        startNew: boolean;
      }>;
    };
  };
  SYSTEM: (
    layer: MODEL["SYSTEM"],
    dependency: {
      PROCEDURE: MODEL["PROCEDURE"];
      INSTRUMENT: MODEL["INSTRUMENT"];
      COMPONENT: MODEL["COMPONENT"];
    },
  ) => {
    scheduling: {
      loadDay(): Promise<{
        loadFreeDays: boolean;
        storeDays: boolean;
        markLoading: boolean;
        passError: boolean;
        clearDaysAfterError: boolean;
      }>;
      getDay(): Promise<{ matchComponent: boolean }>;
      getCalendar(): Promise<{ matchComponent: boolean }>;
      getMonthDay(): Promise<{
        getEveryDayOfMonth: boolean;
        showFreeDay: boolean;
        closeDayWithoutTimes: boolean;
        closePastDay: boolean;
        closeDayBeyondLimit: boolean;
        markToday: boolean;
        markSelectedDay: boolean;
        markLoadingDays: boolean;
      }>;
      getMonthStep(): Promise<{
        stayAfterCurrentMonth: boolean;
        moveBothWays: boolean;
        stayBeforeLastMonth: boolean;
      }>;
      moveCalendar(): Promise<{
        moveCalendar: boolean;
        keepSelectedDay: boolean;
      }>;
      selectDay(): Promise<{ selectDay: boolean; clearTime: boolean }>;
      selectTime(): Promise<{ selectTime: boolean; keepDay: boolean }>;
      createBooking(): Promise<{
        useSelectedTime: boolean;
        leaveContactEmpty: boolean;
      }>;
      getProblem(): Promise<{ matchComponent: boolean }>;
      bookSession(): Promise<{ bookSession: boolean; passError: boolean }>;
      getContactLink(): Promise<{
        openWhatsapp: boolean;
        describeSession: boolean;
      }>;
    };
  };
  OPERATION: (
    layer: MODEL["OPERATION"],
    dependency: {
      PROCEDURE: MODEL["PROCEDURE"];
      INSTRUMENT: MODEL["INSTRUMENT"];
      COMPONENT: MODEL["COMPONENT"];
      SYSTEM: MODEL["SYSTEM"];
    },
  ) => {
    agenda: {
      getPractice(): Promise<{ matchComponent: boolean }>;
      loadDay(): Promise<{ loadDays: boolean; markLoadingAtOnce: boolean }>;
      getDay(): Promise<{ matchSystem: boolean; rejectInvalidDayIds: boolean }>;
      getCalendar(): Promise<{ matchSystem: boolean }>;
      getMonthDay(): Promise<{ matchSystem: boolean }>;
      getMonthStep(): Promise<{ matchSystem: boolean }>;
      moveCalendar(): Promise<{
        moveCalendar: boolean;
        rejectMonthOutOfRange: boolean;
      }>;
      selectDay(): Promise<{
        selectDay: boolean;
        rejectDayWithoutTimes: boolean;
      }>;
      selectTime(): Promise<{
        selectTime: boolean;
        rejectTakenTime: boolean;
        rejectTimeWithoutDay: boolean;
      }>;
      createBooking(): Promise<{ matchSystem: boolean }>;
      getProblem(): Promise<{
        matchSystem: boolean;
        rejectMissingBooking: boolean;
      }>;
      bookSession(): Promise<{
        bookSession: boolean;
        rejectMissingBooking: boolean;
        rejectMissingTime: boolean;
        rejectInvalidContact: boolean;
        saveNothingInvalid: boolean;
      }>;
      getContactLink(): Promise<{
        matchSystem: boolean;
        rejectMissingBooking: boolean;
      }>;
    };
  };
  APPLICATION: {
    web: (
      layer: MODEL["APPLICATION"]["web"],
      dependency: {
        PROCEDURE: MODEL["PROCEDURE"];
        INSTRUMENT: MODEL["INSTRUMENT"];
        COMPONENT: MODEL["COMPONENT"];
        SYSTEM: MODEL["SYSTEM"];
        OPERATION: MODEL["OPERATION"];
      },
    ) => {
      execute(): Promise<{
        returnResult: boolean;
        showError: boolean;
        hideOldError: boolean;
        warnOwnerInConsole: boolean;
      }>;
      createElement(): Promise<{
        createElementWithTag: boolean;
        applyProperties: boolean;
        applyAttributes: boolean;
        appendChildren: boolean;
        createEmptyElementByDefault: boolean;
      }>;
      renderDay(): Promise<{
        identifyDay: boolean;
        showDayNumber: boolean;
        describeDay: boolean;
        markDay: boolean;
        pressSelectedDay: boolean;
        disableOtherDays: boolean;
      }>;
      renderCalendar(): Promise<{
        showMonth: boolean;
        alignFirstWeekday: boolean;
        showEveryDay: boolean;
        showFreeDay: boolean;
        limitMonths: boolean;
        slideOnlyWhenMoving: boolean;
      }>;
      renderTime(): Promise<{
        inviteToSelectDay: boolean;
        showLoading: boolean;
        showTimes: boolean;
        explainFullDay: boolean;
      }>;
      renderProblem(): Promise<{
        showProblem: boolean;
        ignoreOtherFields: boolean;
        clearProblem: boolean;
      }>;
      renderSuccess(): Promise<{
        confirmSession: boolean;
        linkWhatsapp: boolean;
        replaceForm: boolean;
        clearForm: boolean;
      }>;
      readBooking(): Promise<{
        readTrimmedFields: boolean;
        readSelectedTime: boolean;
        readTrap: boolean;
      }>;
      drawStar(): Promise<{
        drawRoundStar: boolean;
        followScroll: boolean;
        drawSparklingStar: boolean;
      }>;
      drawShootingStar(): Promise<{ drawTailBehind: boolean }>;
      build(): Promise<{
        startWithDoctype: boolean;
        inlineStyleAndScript: boolean;
        inlineImages: boolean;
        useServer: boolean;
        minify: boolean;
        leaveSimulatorOut: boolean;
      }>;
      run(): Promise<{
        rejectUnknownMode: boolean;
        rejectMissingServer: boolean;
      }>;
      listen(): Promise<
        | {
            loadAgenda: boolean;
            showTimesOfSpreadsheet: boolean;
            moveWithKeyboard: boolean;
            hideTrapFromPeople: boolean;
            rejectIncompleteForm: boolean;
            formatPhone: boolean;
            bookSession: boolean;
            explainTakenTime: boolean;
            saveNothingWhenTaken: boolean;
          }
        | {}
      >;
      listenOnPhone(): Promise<
        | {
            fitScreen: boolean;
            closeModalAfterAnimation: boolean;
            followNavigation: boolean;
            offerWhatsappWhenUnavailable: boolean;
          }
        | {}
      >;
    };
  };
};

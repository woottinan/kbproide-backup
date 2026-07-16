; =============================================================================
; KBProIDE — build/installer.nsh
; =============================================================================
; Modifies the install-mode page:
;   - Show ONLY "Only for me" (hide "All users" radio button)
;   - Show install path + "Install location" label near the bottom
;
; NOTE: requires multiUserUi.nsh patched with customInstallModePageShow hook
;   node_modules/vue-cli-plugin-electron-builder/node_modules/
;   app-builder-lib/templates/nsis/multiUserUi.nsh
;   (must re-apply after npm install)
; =============================================================================

!macro customInstallModePageShow
  ; Hide both original radio buttons and the dynamic info label
  ShowWindow $MultiUser.InstallModePage.AllUsers 0    ; SW_HIDE
  ShowWindow $MultiUser.InstallModePage.CurrentUser 0 ; SW_HIDE
  ShowWindow $RadioButtonLabel1 0                     ; SW_HIDE

  ; Re-create "Only for me" radio button right below description text
  ; $9 = "$(onlyForMe)" text, $0 = current username
  ${NSD_CreateRadioButton} 10u 20u 280u 14u "$9 ($0)"
  Pop $R9
  SendMessage $R9 ${BM_SETCHECK} ${BST_CHECKED} 0

  ; Single line: "Install location: <path>" close to bottom bar — smaller font
  ${NSD_CreateLabel} 0u 115u 295u 12u "Install location: $INSTDIR"
  Pop $R9
  CreateFont $R8 "Segoe UI" "8" "400"
  SendMessage $R9 0x0030 $R8 1
!macroend
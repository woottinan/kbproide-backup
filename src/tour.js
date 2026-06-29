export default {
  endDialog: {
    title: {
      th: "ถึงเวลาลุย !",
      en: "Time to explorer",
    },
    content: {
      th: `เราได้แนะนำคุณสมบัติที่สำคัญของ IDE ไปแล้ว ส่วนอื่นที่เหลือเราให้คุณได้ทดลองได้ตามใจชอบและหวังว่าคุณจะถูกใจ
      <br/><br/>   หากมีข้อสงสัยหรือคำชี้แนะเพิ่มเติมสามารถแจ้งเข้ามาได้ที่
      <a href="#"
         onclick="require('electron').shell.openExternal('https://github.com/MakerAsia/KBProIDE/issues')">
          <strong> Github </strong> </a>  ได้เลย  `,
      en: `That it, all our main features and hope you like it. You can explorer the IDE now. If you have any suggestions/issues or comment, please kindly let us know
      <a href="#"
         onclick="require('electron').shell.openExternal('https://github.com/MakerAsia/KBProIDE/issues')">
          <strong> Github </strong> </a>
      `,
    },
  },
  button: {
    th: {
      buttonSkip: "ปิดคำแนะนำนี้",
      buttonPrevious: "ย้อนกลับ",
      buttonNext: "ถัดไป",
      buttonStop: "สิ้นสุด",
    },
    en: {
      buttonSkip: "Skip tour",
      buttonPrevious: "Previous",
      buttonNext: "Next",
      buttonStop: "Finish",
    },
  },
  th: [
    {
      //0
      target: ".v-toolbar__content",
      content: `นี่คือเมนูของ KBIDE เครื่องมือทั้งหมดจะถูกรวบรวมไว้ที่นี่เพื่อให้ใช้งานได้ง่าย`,
      params: {
        highlight: true,
      },
    },
    {
      //1
      target: "#inspire > div.application--wrap > main > div > div",
      content: `นี่คือพื้นที่ทำงานหลัก คุณสามารถเขียนโปรแกรมด้วยบล็อคหรือโค้ดได้ที่นี่`,
      params: {
        highlight: true,
      },
    },
    {
      //2
      target: "#inspire > div.application--wrap > footer",
      content: `StatusBar แสดงสถานะต่างๆ เช่น พอร์ต, โหมดการทำงาน`,
      params: {
        highlight: true,
      },
    },
    {
      //3
      target: "#kbide-tour-mode-btn",
      content: `<strong>โหมดการเขียนโปรแกรม</strong><br>เปลี่ยนระหว่าง Block (บล็อค) / Code (โค้ด) / Split (ทั้งคู่) ได้ที่ปุ่มนี้`,
      params: {
        highlight: true,
        placement: "bottom",
      },
    },
    {
      //4
      target: "#kbide-tour-board-btn",
      content: `<strong>Board Manager</strong><br>จัดการบอร์ดที่ใช้งาน คุณสามารถติดตั้ง / เปลี่ยน / ลบบอร์ดได้ที่เมนูนี้`,
      params: {
        highlight: true,
        placement: "bottom",
      },
    },
    {
      //5
      target: "#kbide-tour-plugin-btn",
      content: `<strong>Plugin Manager</strong><br>ติดตั้งปลั๊กอินเพื่อเพิ่มบล็อคพิเศษ เช่น เซ็นเซอร์, IoT, Bluetooth`,
      params: {
        highlight: true,
        placement: "bottom",
      },
    },
    {
      //6
      target: "#kbide-tour-example-btn",
      content: `<strong>ตัวอย่างโปรแกรม</strong><br>มีตัวอย่างบล็อคและโค้ดหลายหมวดหมู่ให้เรียนรู้`,
      params: {
        highlight: true,
        placement: "bottom",
      },
    },
    {
      //7
      target: "#kbide-tour-setting-btn",
      content: `<strong>ตั้งค่า IDE</strong><br>ปรับธีม, สี, ขนาดตัวอักษร และค่าต่างๆ ของ editor`,
      params: {
        highlight: true,
        placement: "bottom",
      },
    },
    {
      //8
      target: "#themeSetting > div",
      content: `ปรับแต่ง IDE ได้ที่นี่ รองรับ dark/light mode และสีธีมหลากหลาย`,
      params: {
        modifiers: {
          preventOverflow: { enabled: false },
          hide: { enabled: false },
        },
        placement: "left",
        highlight: true,
      },
    },
    {
      //9
      target: "#kbide-pkg-btn",
      content: `<strong>Package Manager</strong> — ก่อนที่จะ compile หรือ upload โค้ดได้ คุณต้องติดตั้ง <em>platform toolchain</em> ให้ตรงกับบอร์ดของคุณก่อน<br><br>กดปุ่มนี้เพื่อเปิด Package Manager`,
      params: { highlight: true, placement: "bottom" },
    },
    {
      //10
      target: "#kbide-online-section",
      content: `เลือก platform ที่รองรับบอร์ดของคุณแล้วกด <strong>INSTALL</strong><br><br>ป้าย <span style="background:rgba(234,179,8,0.2);color:#854d0e;padding:1px 6px;border-radius:8px;font-size:11px;font-weight:700">สำหรับบอร์ดของคุณ</span> จะไฮไลต์ platform ที่คุณต้องการ`,
      params: { highlight: true, placement: "bottom" },
    },
  ],
  en: [
    {
      //0
      target: ".v-toolbar__content",
      content: `KBIDE menu is collected here — left side for KBIDE tools, right side for board actions`,
      params: {
        highlight: true,
      },
    },
    {
      //1
      target: "#inspire > div.application--wrap > main > div > div",
      content: `This is your main workspace for writing block or code programs`,
      params: {
        highlight: true,
      },
    },
    {
      //2
      target: "#inspire > div.application--wrap > footer",
      content: `StatusBar — monitors active port, mode, and IDE status`,
      params: {
        highlight: true,
      },
    },
    {
      //3
      target: "#kbide-tour-mode-btn",
      content: `<strong>Programming Mode</strong><br>Switch between Block / Code / Split mode here`,
      params: {
        highlight: true,
        placement: "bottom",
      },
    },
    {
      //4
      target: "#kbide-tour-board-btn",
      content: `<strong>Board Manager</strong><br>Install, change, or remove your development board here`,
      params: {
        highlight: true,
        placement: "bottom",
      },
    },
    {
      //5
      target: "#kbide-tour-plugin-btn",
      content: `<strong>Plugin Manager</strong><br>Install plugins to add extra blocks — sensors, IoT, Bluetooth, and more`,
      params: {
        highlight: true,
        placement: "bottom",
      },
    },
    {
      //6
      target: "#kbide-tour-example-btn",
      content: `<strong>Examples</strong><br>Browse block and code examples grouped by category`,
      params: {
        highlight: true,
        placement: "bottom",
      },
    },
    {
      //7
      target: "#kbide-tour-setting-btn",
      content: `<strong>Settings</strong><br>Customize theme, colors, and editor font size`,
      params: {
        highlight: true,
        placement: "bottom",
      },
    },
    {
      //8
      target: "#themeSetting > div",
      content: `Adjust IDE appearance here — supports dark/light mode and custom theme colors`,
      params: {
        highlight: true,
        placement: "left",
        modifiers: {
          preventOverflow: { enabled: false },
          hide: { enabled: false },
        },
      },
    },
    {
      //9
      target: "#kbide-pkg-btn",
      content: `<strong>Package Manager</strong> — Before you can compile or upload code, you need to install the <em>platform toolchain</em> that matches your board.<br><br>Click this button to open Package Manager.`,
      params: { highlight: true, placement: "bottom" },
    },
    {
      //10
      target: "#kbide-online-section",
      content: `Choose the platform that supports your board and click <strong>INSTALL</strong><br><br>The <span style="background:rgba(234,179,8,0.2);color:#854d0e;padding:1px 6px;border-radius:8px;font-size:11px;font-weight:700">For your board</span> badge highlights the platform you need.`,
      params: { highlight: true, placement: "bottom" },
    },
  ],
};
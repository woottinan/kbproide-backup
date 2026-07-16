const dirIcon = Vue.prototype.$global.board.board_info.dir;
module.exports = {
    base_blocks: [ // use "blocks : [ " in normally situation but this need to override base block from esp-idf platforms
        {
            name: 'PuppyGathering',
            index: 1,
            color: '230',
            icon: `file:///${dirIcon}/static/cover.png`,
            blocks: [
                // ── Sensor ────────────────────────────────────────────
                {
                    type: 'category',
                    name: 'Sensor',
                    icon: '/static/icons/icons8_electronics_96px.png',
                    blocks: [
                        'sw1_press',
                        'sw1_press_one',
                        'show_reset_reason',
                        'button_1_status',
                        'Light_Sensor',
                        'Light_Sensor_F',
                        'Light_Sensor_B',
                        {
                            xml: `<block type="INPUT_digital">
                                <value name="pin">
                                    <shadow type="math_number"><field name="NUM">1</field></shadow>
                                </value>
                            </block>`
                        },
                        { xml: `<sep gap="25"></sep><label text="ถ้าใช้งาน color sensor ตัวที่1 จะต้องต่อ SDA SCL ตามปกติ" web-class="main-content"></label>` },
                        { xml: `<sep gap="25"></sep><label text="ถ้าใช้งาน color sensor ตัวที่2 จะต้องต่อ SDA=Servo3 SCL=Servo4" web-class="main-content"></label>` },
                        {
                            xml: `<block type="TCS_color_status">
                                <value name="_color">
                                    <shadow type="math_number"><field name="NUM">500</field></shadow>
                                </value>
                            </block>`
                        },
                        {
                            xml: `<block type="TCS_color_status_B">
                                <value name="_color">
                                    <shadow type="math_number"><field name="NUM">500</field></shadow>
                                </value>
                            </block>`
                        },
                        'Ultrasonic_sensor',
                        {
                            xml: `<block type="light_threshold_set_mid">
                                <value name="MIN"><shadow type="math_number"><field name="NUM">450</field></shadow></value>
                                <value name="MAX"><shadow type="math_number"><field name="NUM">950</field></shadow></value>
                            </block>`
                        },
                        {
                            xml: `<block type="kb_abs">
                                <value name="X"><shadow type="math_number"><field name="NUM">-5</field></shadow></value>
                            </block>`
                        },
                        {
                            xml: `<block type="knob_menu_n">
                                <field name="pin">0</field>
                                <field name="n">3</field>
                            </block>`
                        },
                    ]
                },
                // ── IMU ───────────────────────────────────────────────
                {
                    type: 'category',
                    name: 'IMU',
                    icon: '/static/icons/icons8_Story_Time_96px.png',
                    blocks: [
                        'IMU_begin',
                'IMU_resetTo180',
                'IMU_set_dataFor_turnDirection',
                'IMU_getData',
                'IMU_getData_Yaw',
                'IMU_TurnByAngle',
                //'IMU_TurnByDirection',
                'IMU_TurnPID',
                'IMU_moveStraightPID',
                'IMU_moveStraightDirection',
                'IMU_moveStraightPID_Encoder',
                'IMU_moveStraightDirection_Encoder',
                {
                    xml: `<block type="IMU_moveStraightPID_step">
  <value name="S2">
    <block type="logic_compare">
      <field name="OP">LT</field>
      <value name="A"><block type="Light_Sensor" /></value>
      <value name="B"><shadow type="math_number"><field name="NUM">500</field></shadow></value>
    </block>
  </value>
</block>`
                },
                'IMU_moveStraightDirection_noLoop',
                        'read_Encoder',
                        'reset_Encoder',
                        'wantloop_move_straight_fix',
                        {
                            xml: `<block type="encoder_delta_lt_target">
  <value name="CUR"><shadow type="math_number"><field name="NUM">0</field></shadow></value>
  <value name="BASE"><shadow type="math_number"><field name="NUM">0</field></shadow></value>
  <value name="TARGET"><shadow type="math_number"><field name="NUM">1000</field></shadow></value>
</block>`
                        },
                        'move_Go_Straight_Fix',
                    ]
                },
            ]
        },
        //display
        {
            name: "Display",
            index: 2,
            color: "230",
            icon: "/static/icons/icons8_picture_96px_1.png",
            blocks: [
                // "i2c128x64_create_image",
                // {
                //     xml:
                //         `<block type="i2c128x64_display_image">
                //                 <value name="img">
                //                     <block type="variables_get">
                //                         <field name="VAR">img1</field>
                //                     </block>
                //                 </value>
                //                 <value name="x">
                //                     <shadow type="math_number">
                //                         <field name="NUM">0</field>
                //                     </shadow>
                //                 </value>
                //                 <value name="y">
                //                     <shadow type="math_number">
                //                         <field name="NUM">0</field>
                //                     </shadow>
                //                 </value>
                //                 <value name="width">
                //                     <shadow type="math_number">
                //                         <field name="NUM">160</field>
                //                     </shadow>
                //                 </value>
                //                 <value name="height">
                //                     <shadow type="math_number">
                //                         <field name="NUM">128</field>
                //                     </shadow>
                //                 </value>
                //             </block>`
                // },
                // "webcam_capture_to_file",
                "tft_display_setRotation",
                "tft_display_fillScreen",
                {
                    xml:
                        `<block type="tft_display_print">
                                    <value name="text">
                                        <shadow type="basic_string">
                                            <field name="VALUE">Hello world!</field>
                                        </shadow>
                                    </value>
                                    <value name="x">
                                        <shadow type="math_number">
                                            <field name="NUM">0</field>
                                        </shadow>
                                    </value>
                                    <value name="y">
                                        <shadow type="math_number">
                                            <field name="NUM">0</field>
                                        </shadow>
                                    </value>
                                    <value name="size">
                                        <shadow type="math_number">
                                            <field name="NUM">1</field>
                                        </shadow>
                                    </value>
                                </block>`
                },
                {
                    xml:
                        `<block type="tft_display_print2">
                                    <value name="text">
                                        <shadow type="basic_string">
                                            <field name="VALUE">Hello world!</field>
                                        </shadow>
                                    </value>
                                    <value name="x">
                                        <shadow type="math_number">
                                            <field name="NUM">0</field>
                                        </shadow>
                                    </value>
                                    <value name="y">
                                        <shadow type="math_number">
                                            <field name="NUM">0</field>
                                        </shadow>
                                    </value>
                                    <value name="size">
                                        <shadow type="math_number">
                                            <field name="NUM">1</field>
                                        </shadow>
                                    </value>
                                </block>`
                },
                {
                    xml:
                        `<block type="tft_display_draw_line">
                                    <value name="x0">
                                        <shadow type="math_number">
                                            <field name="NUM">10</field>
                                        </shadow>
                                    </value>
                                    <value name="y0">
                                        <shadow type="math_number">
                                            <field name="NUM">10</field>
                                        </shadow>
                                    </value>
                                    <value name="x1">
                                        <shadow type="math_number">
                                            <field name="NUM">100</field>
                                        </shadow>
                                    </value>
                                    <value name="y1">
                                        <shadow type="math_number">
                                            <field name="NUM">50</field>
                                        </shadow>
                                    </value>
                                </block>`
                },
                {
                    xml:
                        `<block type="tft_display_draw_rect">
                                    <value name="x">
                                        <shadow type="math_number">
                                            <field name="NUM">10</field>
                                        </shadow>
                                    </value>
                                    <value name="y">
                                        <shadow type="math_number">
                                            <field name="NUM">10</field>
                                        </shadow>
                                    </value>
                                    <value name="width">
                                        <shadow type="math_number">
                                            <field name="NUM">50</field>
                                        </shadow>
                                    </value>
                                    <value name="height">
                                        <shadow type="math_number">
                                            <field name="NUM">30</field>
                                        </shadow>
                                    </value>
                                </block>`
                },
                {
                    xml:
                        `<block type="tft_display_draw_circle">
                                    <value name="x">
                                        <shadow type="math_number">
                                            <field name="NUM">64</field>
                                        </shadow>
                                    </value>
                                    <value name="y">
                                        <shadow type="math_number">
                                            <field name="NUM">32</field>
                                        </shadow>
                                    </value>
                                    <value name="r">
                                        <shadow type="math_number">
                                            <field name="NUM">20</field>
                                        </shadow>
                                    </value>
                                </block>`
                },
                "basic_string"
            ]
        },
        //motor
        {
            name: 'Motor',
            index: 3,
            color: '230',
            //icon: "/static/icons/icons8_workflow_128px.png",
            icon: `file:///${dirIcon}/static/electric-motor.png`,
            blocks: [
                // ── Servo ─────────────────────────────────────────────
                {
                    type: 'category',
                    name: 'Servo',
                    icon: '/static/icons/icons8_Story_Time_96px.png',
                    blocks: [
                        {
                            xml:
                                `<block type="PuppyBot_servo">
                        <value name="ch">
                            <shadow type="math_number">
                                <field name="NUM">1</field>
                            </shadow>
                        </value>
                        <value name="angle">
                            <shadow type="math_number">
                                <field name="NUM">90</field>
                            </shadow>
                        </value>
                    </block>`
                        },
                        {
                            xml:
                                `<block type="PuppyBot_servo_speed_control">
                        <value name="ch">
                            <shadow type="math_number">
                                <field name="NUM">1</field>
                            </shadow>
                        </value>
                        <value name="servo_degree">
                            <shadow type="math_number">
                                <field name="NUM">90</field>
                            </shadow>
                        </value>
                        <value name="traget_degree">
                            <shadow type="math_number">
                                <field name="NUM">120</field>
                            </shadow>
                        </value>
                        <value name="Step">
                            <shadow type="math_number">
                                <field name="NUM">1</field>
                            </shadow>
                        </value>
                        <value name="servo_speed">
                            <shadow type="math_number">
                                <field name="NUM">5</field>
                            </shadow>
                        </value>
                    </block>`
                        },
                    ]
                },
                // ── Move ──────────────────────────────────────────────
                {
                    type: 'category',
                    name: 'Move',
                    icon: `file:///${dirIcon}/static/electric-motor.png`,
                    blocks: [
                'PuppyBot_stop',
                {
                    xml:
                        `<block type="PuppyBot_stop_time">
                        <value name="time">
                            <shadow type="math_number">
                                <field name="NUM">500</field>
                            </shadow>
                        </value>
                    </block>`
                },
                {
                    xml:
                        `<block type="PuppyBot_stop_ch">
                        <value name="speed">
                            <shadow type="math_number">
                                <field name="NUM">50</field>
                            </shadow>
                        </value>
                    </block>`
                },

                {
                    xml: `
    <block type="PuppyBot_drive_move">
      <field name="drive">2</field>
      <field name="dir">FWD</field>
      <value name="speed">
        <shadow type="math_number">
          <field name="NUM">50</field>
        </shadow>
      </value>
      <value name="delay_ms">
        <shadow type="math_number">
          <field name="NUM">1000</field>
        </shadow>
      </value>
      <field name="STOP">FALSE</field>
      <value name="stop_delay">
        <shadow type="math_number">
          <field name="NUM">200</field>
        </shadow>
      </value>
    </block>
  `
                },

                {
                    xml:
                        `<block type="PuppyBotmotor2WD">
                        <value name="speed">
                            <shadow type="math_number">
                                <field name="NUM">50</field>
                            </shadow>
                        </value>
                    </block>`
                },
                // {
                //     xml: `<sep gap="25"></sep><label text="ระบบขับเคลื่อน 4 ล้อ แบ่งเป็น M1=หน้าซ้าย M2=หน้าขวา M3=หลังซ้าย M4=หลังขวา" web-class="main-content"></label>`
                // },
                // {
                //     xml:
                //         `<block type="PuppyBotmotor4WD">
                //         <value name="speed">
                //             <shadow type="math_number">
                //                 <field name="NUM">50</field>
                //             </shadow>
                //         </value>
                //     </block>`
                // },
                {
                    xml:
                        `<block type="PuppyBotmotor_Mecanum">
                        <value name="speed">
                            <shadow type="math_number">
                                <field name="NUM">50</field>
                            </shadow>
                        </value>
                    </block>`
                },
                {
                    xml:
                        `<block type="PuppyBot_forward">
                        <value name="speed">
                            <shadow type="math_number">
                                <field name="NUM">50</field>
                            </shadow>
                        </value>
                    </block>`
                },
                {
                    xml:
                        `<block type="PuppyBot_backward">
                        <value name="speed">
                            <shadow type="math_number">
                                <field name="NUM">50</field>
                            </shadow>
                        </value>
                    </block>`
                },
                {
                    xml:
                        `<block type="PuppyBot_spin_left">
                        <value name="speed">
                            <shadow type="math_number">
                                <field name="NUM">50</field>
                            </shadow>
                        </value>
                    </block>`
                },
                {
                    xml:
                        `<block type="PuppyBot_spin_right">
                        <value name="speed">
                            <shadow type="math_number">
                                <field name="NUM">50</field>
                            </shadow>
                        </value>
                    </block>`
                },
                {
                    xml:
                        `<block type="PuppyBot_turn_left">
                        <value name="speed">
                            <shadow type="math_number">
                                <field name="NUM">50</field>
                            </shadow>
                        </value>
                    </block>`
                },
                {
                    xml:
                        `<block type="PuppyBot_turn_right">
                        <value name="speed">
                            <shadow type="math_number">
                                <field name="NUM">50</field>
                            </shadow>
                        </value>
                    </block>`
                },
                {
                    xml:
                        `<block type="PuppyBot">
                        <value name="ch">
                            <shadow type="math_number">
                                <field name="NUM">50</field>
                            </shadow>
                        </value>
                        <value name="dir">
                            <shadow type="math_number">
                                <field name="NUM">50</field>
                            </shadow>
                        </value>
                        <value name="speed">
                            <shadow type="math_number">
                                <field name="NUM">50</field>
                            </shadow>
                        </value>
                    </block>`
                },
                {
                    xml:
                        `<block type="PuppyBot_forward2">
                        <value name="speed1">
                            <shadow type="math_number">
                                <field name="NUM">50</field>
                            </shadow>
                        </value>
                        <value name="speed2">
                            <shadow type="math_number">
                                <field name="NUM">50</field>
                            </shadow>
                        </value>
                    </block>`
                },
                {
                    xml:
                        `<block type="PuppyBot_backward2">
                        <value name="speed1">
                            <shadow type="math_number">
                                <field name="NUM">50</field>
                            </shadow>
                        </value>
                        <value name="speed2">
                            <shadow type="math_number">
                                <field name="NUM">50</field>
                            </shadow>
                        </value>
                    </block>`
                },
                {
                    xml:
                        `<block type="PuppyBot_forward2_4WD">
                        <value name="speed1">
                            <shadow type="math_number">
                                <field name="NUM">50</field>
                            </shadow>
                        </value>
                        <value name="speed2">
                            <shadow type="math_number">
                                <field name="NUM">50</field>
                            </shadow>
                        </value>
                    </block>`
                },
                {
                    xml:
                        `<block type="PuppyBot_backward2_4WD">
                        <value name="speed1">
                            <shadow type="math_number">
                                <field name="NUM">50</field>
                            </shadow>
                        </value>
                        <value name="speed2">
                            <shadow type="math_number">
                                <field name="NUM">50</field>
                            </shadow>
                        </value>
                    </block>`
                },
                    ]
                },
            ]
        },
        //PID
        {
            name: 'PID',
            index: 4,
            color: '230',
            icon: `file:///${dirIcon}/static/PID.png`,
            blocks: [
                // ── Monitor ──────────────────────────────────────────
                {
                    type: 'category',
                    name: 'Monitor',
                    icon: '/static/icons/icons8_serial_tasks_96px.png',
                    blocks: [
                        // 'PuppyGathering_print_sensor_normal',
                        'PuppyGathering_print_sensor_mux',
                        'PuppyGathering_mux16_display',
                        'PuppyGathering_debug_readline',
                        {
                            xml:
                                `<block type="PuppyBot_Calibrate_Print">
                                    <value name="rounds">
                                        <shadow type="math_number"><field name="NUM">2000</field></shadow>
                                    </value>
                                </block>`
                        },
                    ]
                },
                // ── Front ─────────────────────────────────────────────
                {
                    type: 'category',
                    name: 'Front',
                    icon: '/static/icons/icons8_workflow_128px.png',
                    blocks: [
                'PuppyBot_PID_setmode_sensor',
                { xml: `<block type="PuppyBot_PID_setPin"></block>` },

                {
                    xml:
                        `<block type="PuppyBot_Run_PID">
	                        <value name="speed">
	                            <shadow type="math_number">
	                                <field name="NUM">30</field>
	                            </shadow>
	                        </value>
	                        <value name="KP">
	                            <shadow type="math_number">
	                                <field name="NUM">0.2</field>
	                            </shadow>
	                        </value>
	                        <value name="KD">
	                            <shadow type="math_number">
	                                <field name="NUM">0</field>
	                            </shadow>
	                        </value>
	                    </block>`
                },
                {
                    xml:
                        `<block type="PuppyBot_Run_PID_until_frontSensor">
                            <value name="speed">
                                <shadow type="math_number">
                                    <field name="NUM">30</field>
                                </shadow>
                            </value>
                            <value name="KP">
                                <shadow type="math_number">
                                    <field name="NUM">0.2</field>
                                </shadow>
                            </value>
                            <value name="KD">
                                <shadow type="math_number">
                                    <field name="NUM">0</field>
                                </shadow>
                            </value>
                            <value name="sumSensor">
                                <shadow type="math_number">
                                    <field name="NUM">200</field>
                                </shadow>
                            </value>
                        </block>`
                },
                'PuppyBot_PID_stop',
                {
                    xml:
                        `<block type="PuppyBot_Run_PID_ramp">
                            <value name="speed_start">
                                <shadow type="math_number"><field name="NUM">30</field></shadow>
                            </value>
                            <value name="speed_max">
                                <shadow type="math_number"><field name="NUM">50</field></shadow>
                            </value>
                            <value name="duration">
                                <shadow type="math_number"><field name="NUM">5000</field></shadow>
                            </value>
                            <value name="KP">
                                <shadow type="math_number"><field name="NUM">0.2</field></shadow>
                            </value>
                            <value name="KD">
                                <shadow type="math_number"><field name="NUM">0</field></shadow>
                            </value>
                        </block>`
                },
                {
                    xml:
                        `<block type="PuppyBot_Run_PID_timer">
                            <value name="speed">
                                <shadow type="math_number"><field name="NUM">30</field></shadow>
                            </value>
                            <value name="duration">
                                <shadow type="math_number"><field name="NUM">5000</field></shadow>
                            </value>
                            <value name="KP">
                                <shadow type="math_number"><field name="NUM">0.2</field></shadow>
                            </value>
                            <value name="KD">
                                <shadow type="math_number"><field name="NUM">0</field></shadow>
                            </value>
                        </block>`
                },
                // {xml:`<block type="Read_Min_Front_Sensor"></block>`},
                {
                    xml:
                        `<block type="PuppyBot_Run_PID_gap">
                            <value name="speed">
                                <shadow type="math_number"><field name="NUM">30</field></shadow>
                            </value>
                            <value name="duration">
                                <shadow type="math_number"><field name="NUM">500</field></shadow>
                            </value>
                            <value name="gap_time">
                                <shadow type="math_number"><field name="NUM">300</field></shadow>
                            </value>
                            <value name="sum_threshold">
                                <shadow type="math_number"><field name="NUM">100</field></shadow>
                            </value>
                            <value name="KP">
                                <shadow type="math_number"><field name="NUM">0.2</field></shadow>
                            </value>
                            <value name="KD">
                                <shadow type="math_number"><field name="NUM">0</field></shadow>
                            </value>
                        </block>`
                },


                {
                    xml:
                        `<block type="PuppyBot_Run_PID_cross">
                            <value name="speed">
                                <shadow type="math_number"><field name="NUM">30</field></shadow>
                            </value>
                            <value name="KP">
                                <shadow type="math_number"><field name="NUM">0.2</field></shadow>
                            </value>
                            <value name="KD">
                                <shadow type="math_number"><field name="NUM">0</field></shadow>
                            </value>
                            <value name="sum_min">
                                <shadow type="math_number"><field name="NUM">300</field></shadow>
                            </value>
                            <value name="cross_count">
                                <shadow type="math_number"><field name="NUM">1</field></shadow>
                            </value>
                            <value name="stop_delay">
                                <shadow type="math_number"><field name="NUM">100</field></shadow>
                            </value>
                        </block>`
                },
                {
                    xml:
                        `<block type="PuppyBot_Run_PID_adaptive">
                            <value name="speed_min">
                                <shadow type="math_number"><field name="NUM">20</field></shadow>
                            </value>
                            <value name="speed_max">
                                <shadow type="math_number"><field name="NUM">50</field></shadow>
                            </value>
                            <value name="duration">
                                <shadow type="math_number"><field name="NUM">5000</field></shadow>
                            </value>
                            <value name="KP">
                                <shadow type="math_number"><field name="NUM">0.2</field></shadow>
                            </value>
                            <value name="KD">
                                <shadow type="math_number"><field name="NUM">0</field></shadow>
                            </value>
                        </block>`
                },
                {
                    xml:
                        `<block type="PuppyBot_spin_find_line">
                            <value name="speed">
                                <shadow type="math_number"><field name="NUM">30</field></shadow>
                            </value>
                            <value name="sum_min">
                                <shadow type="math_number"><field name="NUM">100</field></shadow>
                            </value>
                            <value name="timeout">
                                <shadow type="math_number"><field name="NUM">2000</field></shadow>
                            </value>
                        </block>`
                },
                        'Read_Status_Front_Sensor',
                        'Read_Ref_Front_Sensor',
                        'PID_readSumSensor',
                        'PID_readLine',
                    ]
                },
                // ── Back ──────────────────────────────────────────────
                {
                    type: 'category',
                    name: 'Back',
                    icon: '/static/icons/icons8_workflow_128px.png',
                    blocks: [
                'PuppyBot_PID_setmode_sensor_B',
                { xml: `<block type="PuppyBot_PID_setPin16_B"></block>` },
                // { xml: `<block type="PuppyBot_PID_setPin_B"></block>` },
                {
                    xml:
                        `<block type="PuppyBot_Run_PID_B">
	                        <value name="speed">
	                            <shadow type="math_number">
	                                <field name="NUM">30</field>
	                            </shadow>
	                        </value>
	                        <value name="KP">
	                            <shadow type="math_number">
	                                <field name="NUM">0.2</field>
	                            </shadow>
	                        </value>
	                        <value name="KD">
	                            <shadow type="math_number">
	                                <field name="NUM">0</field>
	                            </shadow>
	                        </value>
	                    </block>`
                },
                {
                    xml:
                        `<block type="PuppyBot_Run_PID_B_until_backSensor">
                            <value name="speed">
                                <shadow type="math_number">
                                    <field name="NUM">30</field>
                                </shadow>
                            </value>
                            <value name="KP">
                                <shadow type="math_number">
                                    <field name="NUM">0.2</field>
                                </shadow>
                            </value>
                            <value name="KD">
                                <shadow type="math_number">
                                    <field name="NUM">0</field>
                                </shadow>
                            </value>
                            <value name="sumSensor">
                                <shadow type="math_number">
                                    <field name="NUM">200</field>
                                </shadow>
                            </value>
                        </block>`
                },
                {
                    xml:
                        `<block type="PuppyBot_Run_PID_B_ramp">
                            <value name="speed_start">
                                <shadow type="math_number"><field name="NUM">30</field></shadow>
                            </value>
                            <value name="speed_max">
                                <shadow type="math_number"><field name="NUM">50</field></shadow>
                            </value>
                            <value name="duration">
                                <shadow type="math_number"><field name="NUM">5000</field></shadow>
                            </value>
                            <value name="KP">
                                <shadow type="math_number"><field name="NUM">0.2</field></shadow>
                            </value>
                            <value name="KD">
                                <shadow type="math_number"><field name="NUM">0</field></shadow>
                            </value>
                        </block>`
                },
                {
                    xml:
                        `<block type="PuppyBot_Run_PID_B_timer">
                            <value name="speed">
                                <shadow type="math_number"><field name="NUM">30</field></shadow>
                            </value>
                            <value name="duration">
                                <shadow type="math_number"><field name="NUM">5000</field></shadow>
                            </value>
                            <value name="KP">
                                <shadow type="math_number"><field name="NUM">0.2</field></shadow>
                            </value>
                            <value name="KD">
                                <shadow type="math_number"><field name="NUM">0</field></shadow>
                            </value>
                        </block>`
                },
                {
                    xml:
                        `<block type="PuppyBot_Run_PID_B_gap">
                            <value name="speed">
                                <shadow type="math_number"><field name="NUM">30</field></shadow>
                            </value>
                            <value name="duration">
                                <shadow type="math_number"><field name="NUM">500</field></shadow>
                            </value>
                            <value name="gap_time">
                                <shadow type="math_number"><field name="NUM">300</field></shadow>
                            </value>
                            <value name="sum_threshold">
                                <shadow type="math_number"><field name="NUM">100</field></shadow>
                            </value>
                            <value name="KP">
                                <shadow type="math_number"><field name="NUM">0.2</field></shadow>
                            </value>
                            <value name="KD">
                                <shadow type="math_number"><field name="NUM">0</field></shadow>
                            </value>
                        </block>`
                },

                {
                    xml:
                        `<block type="PuppyBot_Run_PID_B_cross">
                            <value name="speed">
                                <shadow type="math_number"><field name="NUM">30</field></shadow>
                            </value>
                            <value name="KP">
                                <shadow type="math_number"><field name="NUM">0.2</field></shadow>
                            </value>
                            <value name="KD">
                                <shadow type="math_number"><field name="NUM">0</field></shadow>
                            </value>
                            <value name="sum_min">
                                <shadow type="math_number"><field name="NUM">300</field></shadow>
                            </value>
                            <value name="cross_count">
                                <shadow type="math_number"><field name="NUM">1</field></shadow>
                            </value>
                            <value name="stop_delay">
                                <shadow type="math_number"><field name="NUM">100</field></shadow>
                            </value>
                        </block>`
                },
                {
                    xml:
                        `<block type="PuppyBot_Run_PID_B_adaptive">
                            <value name="speed_min">
                                <shadow type="math_number"><field name="NUM">20</field></shadow>
                            </value>
                            <value name="speed_max">
                                <shadow type="math_number"><field name="NUM">50</field></shadow>
                            </value>
                            <value name="duration">
                                <shadow type="math_number"><field name="NUM">5000</field></shadow>
                            </value>
                            <value name="KP">
                                <shadow type="math_number"><field name="NUM">0.2</field></shadow>
                            </value>
                            <value name="KD">
                                <shadow type="math_number"><field name="NUM">0</field></shadow>
                            </value>
                        </block>`
                },
                {
                    xml:
                        `<block type="PuppyBot_spin_find_line_B">
                            <value name="speed">
                                <shadow type="math_number"><field name="NUM">30</field></shadow>
                            </value>
                            <value name="sum_min">
                                <shadow type="math_number"><field name="NUM">100</field></shadow>
                            </value>
                            <value name="timeout">
                                <shadow type="math_number"><field name="NUM">2000</field></shadow>
                            </value>
                        </block>`
                },

                // {xml:
                //            `<block type="set_Sensitive_Back_sensor">
                //                  <value name="Sensitive">
                //                      <shadow type="math_number">
                //                          <field name="NUM">80</field>
                //                      </shadow>
                //                  </value>

                //              </block>`
                //    },

                        'Read_Status_Back_Sensor',
                        'Read_Ref_Back_Sensor',
                        'PID_readSumSensor_B',
                        'PID_readLine_B',
                    ]
                },
                // ── Encoder ───────────────────────────────────────────
                {
                    type: 'category',
                    name: 'Encoder',
                    icon: '/static/icons/icons8_workflow_128px.png',
                    blocks: [
                        {
                            xml: `
    <block type="PID_follow_line_by_encoder">
      <field name="DRIVE">0</field>
      <field name="DIR">FWD</field>
      <value name="SPEED"><shadow type="math_number"><field name="NUM">40</field></shadow></value>
      <value name="KP"><shadow type="math_number"><field name="NUM">3</field></shadow></value>
      <value name="KD"><shadow type="math_number"><field name="NUM">0.25</field></shadow></value>
      <value name="ENC_CUR">
        <block type="read_Encoder"></block>
      </value>
      <value name="PULSES"><shadow type="math_number"><field name="NUM">1000</field></shadow></value>
    </block>
  `
                        },
                        {
                            xml: `
    <block type="PID_follow_line_cross">
      <field name="DRIVE">0</field>
      <field name="DIR">FWD</field>
      <value name="SPEED"><shadow type="math_number"><field name="NUM">40</field></shadow></value>
      <value name="KP"><shadow type="math_number"><field name="NUM">3</field></shadow></value>
      <value name="KD"><shadow type="math_number"><field name="NUM">0.25</field></shadow></value>
      <value name="ENC_CUR"><shadow type="math_number"><field name="NUM">0</field></shadow></value>
      <value name="SUMSENSOR"><shadow type="math_number"><field name="NUM">0</field></shadow></value>
      <value name="CROSS_COUNT"><shadow type="math_number"><field name="NUM">1</field></shadow></value>
      <value name="EXTRA_PULSES"><shadow type="math_number"><field name="NUM">100</field></shadow></value>
      <value name="STOP_DELAY"><shadow type="math_number"><field name="NUM">200</field></shadow></value>
    </block>
  `
                        },







                    ]
                },
            ]
        },
        // //GPIO
        // {
        //     name : 'GPIO',
        //     index: 5,
        //     color : '230',
        //     icon : '/static/icons/icons8_electronics_96px.png',
        //     blocks : [
        //         {
        //             xml : 
        //             `<block type="io_setpin">
        //                 <value name="pin">
        //                     <shadow type="math_number">
        //                         <field name="NUM">25</field>
        //                     </shadow>
        //                 </value>
        //             </block>`
        //         },
        //         {
        //             xml : 
        //             `<block type="io_digital_read">
        //                 <value name="pin">
        //                     <shadow type="math_number">
        //                         <field name="NUM">32</field>
        //                     </shadow>
        //                 </value>
        //             </block>`
        //         },
        //         {
        //             xml : 
        //             `<block type="io_digital_write">
        //                 <value name="pin">
        //                     <shadow type="math_number">
        //                         <field name="NUM">33</field>
        //                     </shadow>
        //                 </value>
        //                 <value name="value">
        //                     <shadow type="math_number">
        //                         <field name="NUM">1</field>
        //                     </shadow>
        //                 </value>
        //             </block>`
        //         },                
        //         {
        //             xml : 
        //             `<block type="io_analog_read">
        //                 <value name="pin">
        //                     <shadow type="math_number">
        //                         <field name="NUM">36</field>
        //                     </shadow>
        //                 </value>
        //             </block>`
        //         },
        //         {
        //             xml : 
        //             `<block type="io_pwm_write">
        //                 <value name="pin">
        //                     <shadow type="math_number">
        //                         <field name="NUM">36</field>
        //                     </shadow>
        //                 </value>
        //                 <value name="value">
        //                     <shadow type="math_number">
        //                         <field name="NUM">128</field>
        //                     </shadow>
        //                 </value>
        //             </block>`
        //         },
        //         {
        //             xml : 
        //             `<block type="io_pulse_in">
        //                 <value name="pin">
        //                     <shadow type="math_number">
        //                         <field name="NUM">36</field>
        //                     </shadow>
        //                 </value>
        //             </block>`
        //         },
        //         'io_shift_in',
        //         {
        //             xml : 
        //             `<block type="io_shift_out">
        //                 <value name="data">
        //                     <shadow type="math_number">
        //                         <field name="NUM">127</field>
        //                     </shadow>
        //                 </value>
        //             </block>`
        //         }
        //     ]
        // },
        //Music  
        {
            name: "Music",
            index: 7,
            color: "330",
            icon: "/static/icons/SVG/c6.svg",
            blocks: [
                'puppygathering_buzzer',
                "music_note",
                "music_notes",
                {
                    xml:
                        `<block type="music_play_notes">
                              <value name="note">
                                  <block type="music_notes">
                                      <field name="notes">C4,B4,E4</field>
                                  </block>
                              </value>
                          </block>`
                },
                'music_song_mario_underworld',
                'music_song_jingle_bell',
                'music_song_cannon_rock'
                // 'music_rest',
                // 'music_scale',
                // 'music_set_volume',
                // 'music_get_volume'
            ]
        },
        //Time
        {
            name: 'Time',
            color: '230',
            index: 6,
            icon: '/static/icons/icons8_Story_Time_96px.png',
            blocks: [
                {
                    xml:
                        `<block type="time_delay">
                        <value name="delay">
                            <shadow type="math_number">
                                <field name="NUM">500</field>
                            </shadow>
                        </value>
                    </block>`
                },
                'time_millis',
                'time_micros'
            ]
        },
        //Variables
        {
            name: 'Variables',
            index: 8,
            color: '230',
            icon: '/static/icons/icons8_variable_96px.png',
            custom: 'VARIABLE'
        },
        //Math
        {
            name: 'Math',
            index: 9,
            color: '230',
            icon: '/static/icons/calculator.png',
            blocks: [
                'math_number',
                {
                    xml:
                        `<block type="math_arithmetic">
                        <value name="A">
                            <shadow type="math_number">
                                <field name="NUM">1</field>
                            </shadow>
                        </value>
                        <value name="B">
                            <shadow type="math_number">
                                <field name="NUM">1</field>
                            </shadow>
                        </value>
                    </block>`
                },
                {
                    xml:
                        `<block type="math_variables_set">
                        <value name="VALUE">
                            <shadow type="math_number">
                                <field name="NUM">1</field>
                            </shadow>
                        </value>
                    </block>`
                },
                'math_variables_get',
                {
                    xml:
                        `<block type="math_pow">
                        <value name="NUM1">
                            <shadow type="math_number">
                                <field name="NUM">2</field>
                            </shadow>
                        </value>
                        <value name="NUM2">
                            <shadow type="math_number">
                                <field name="NUM">3</field>
                            </shadow>
                        </value>
                    </block>`
                },
                /*'math_sqrt',*/
                {
                    xml:
                        `<block type="math_single">
                        <value name="NUM">
                            <shadow type="math_number">
                                <field name="NUM">9</field>
                            </shadow>
                        </value>
                    </block>`
                },
                {
                    xml:
                        `<block type="math_trig">
                        <value name="NUM">
                            <shadow type="math_number">
                                <field name="NUM">90</field>
                            </shadow>
                        </value>
                    </block>`
                },
                {
                    xml:
                        `<block type="math_round">
                        <value name="NUM">
                            <shadow type="math_number">
                                <field name="NUM">1.2</field>
                            </shadow>
                        </value>
                    </block>`
                },
                /*'math_min',
                'math_max',
                'math_map',*/
                'math_random_int',
                {
                    xml:
                        `<block type="math_number_property">
                        <value name="NUMBER_TO_CHECK">
                            <shadow type="math_number">
                                <field name="NUM">5</field>
                            </shadow>
                        </value>
                    </block>`
                },
            ]
        },
        //Logic
        {
            name: 'Logic',
            index: 10,
            color: '230',
            icon: '/static/icons/icons8_serial_tasks_96px.png',
            blocks: [
                'controls_if',
                {
                    xml: '<block type="controls_if"><mutation else="1"></mutation></block>'
                },
                'logic_compare',
                'logic_operation',
                'logic_negate',
                'logic_boolean',
            ]
        },
        //Loops
        {
            name: 'Loops',
            index: 11,
            color: '230',
            icon: '/static/icons/icons8_repeat_96px.png',
            blocks: [
                'basic_forever',
                'controls_whileUntil',

                {
                    xml:
                        `<block type="basic_forever_timeout">
                        <value name="timer">
                            <shadow type="math_number">
                                <field name="NUM">100</field>
                            </shadow>
                        </value>
                    </block>`
                },
                {
                    xml:
                        `<block type="basic_forever_count">
                        <value name="timer">
                            <shadow type="math_number">
                                <field name="NUM">10</field>
                            </shadow>
                        </value>
                    </block>`
                },
                {
                    xml:
                        `<block type="controls_for">
                        <value name="FROM">
                            <shadow type="math_number">
                                <field name="NUM">1</field>
                            </shadow>
                        </value>
                        <value name="TO">
                            <shadow type="math_number">
                                <field name="NUM">10</field>
                            </shadow>
                        </value>
                        <value name="BY">
                            <shadow type="math_number">
                                <field name="NUM">1</field>
                            </shadow>
                        </value>
                    </block>`
                },
                'controls_flow_statements',
            ]
        },
        //Advanced
        {
            name: 'Advanced',
            index: 12,
            color: '195',
            icon: '/static/icons/icons8_hacker_128px.png',
            blocks: [
                {
                    type: 'category',
                    name: 'Functions',
                    icon: '/static/icons/icons8_module_96px.png',
                    custom: 'PROCEDURE'
                },
                /*{
                    type : 'category',
                    name : 'Tasks',
                    icon : '/static/icons/icons8_exercise_96px.png',
                    blocks : [
                        'create task',
                        'start task',
                        'stop task'
                    ]
                },*/
                /*{
                    type : 'category',
                    name : 'Arrays',
                    icon : '/static/icons/icons8_stack_96px.png',
                    blocks : [
                        'lists_create_empty',
                        'lists_repeat',
                        'lists_reverse',
                        'lists_isEmpty',
                        'lists_length',
                        'lists_create_with',
                        'lists_indexOf',
                        'lists_getIndex',
                        'lists_setIndex',
                        'lists_getSublist',
                        'lists_sort',
                        'lists_split',
                    ]
                },*/
                {
                    type: 'category',
                    name: 'Text',
                    icon: '/static/icons/icons8_text_color_96px.png',
                    blocks: [
                        'basic_string',
                        {
                            xml:
                                `<block type="text_length">
                                <value name="VALUE">
                                    <shadow type="basic_string">
                                        <field name="VALUE">Hello world!</field>
                                    </shadow>
                                </value>                                    
                            </block>`
                        },
                        'text_join',
                        {
                            xml:
                                `<block type="text_append">
                                <value name="TEXT">
                                    <shadow type="basic_string">
                                        <field name="VALUE">Hello world!</field>
                                    </shadow>
                                </value>                                    
                            </block>`
                        },
                        {
                            xml:
                                `<block type="text_isEmpty">
                                    <value name="VALUE">
                                        <shadow type="basic_string">
                                            <field name="VALUE">Hello world!</field>
                                        </shadow>
                                    </value>                                    
                                </block>`
                        },
                        {
                            xml:
                                `<block type="text_indexOf">
                                <value name="VALUE">
                                    <shadow type="basic_string">
                                        <field name="VALUE">Hello world!</field>
                                    </shadow>
                                </value>                                    
                            </block>`
                        },
                        {
                            xml:
                                `<block type="text_charAt">
                                <value name="VALUE">
                                    <shadow type="basic_string">
                                        <field name="VALUE">Hello world!</field>
                                    </shadow>
                                </value>                                    
                            </block>`
                        },
                        {
                            xml:
                                `<block type="text_getSubstring">
                                <value name="STRING">
                                    <shadow type="basic_string">
                                        <field name="VALUE">Hello world!</field>
                                    </shadow>
                                </value>                                    
                            </block>`
                        },
                        {
                            xml:
                                `<block type="text_changeCase">
                                <value name="TEXT">
                                    <shadow type="basic_string">
                                        <field name="VALUE">Hello world!</field>
                                    </shadow>
                                </value>                                    
                            </block>`
                        },
                        {
                            xml:
                                `<block type="text_trim">
                                <value name="TEXT">
                                    <shadow type="basic_string">
                                        <field name="VALUE">Hello world!</field>
                                    </shadow>
                                </value>                                    
                            </block>`
                        },
                        {
                            xml:
                                `<block type="text_replace">
                                <value name="TEXT">
                                    <shadow type="basic_string">
                                        <field name="VALUE">Hello world!</field>
                                    </shadow>
                                </value>                                    
                            </block>`
                        },
                        //'text_compare',
                        //'text_parse_int'
                    ]
                },
                {
                    type: 'category',
                    name: 'Serial',
                    icon: '/static/icons/SVG/13.svg',
                    blocks: [
                        'serial_usb_init',
                        'serial_hardware_init',
                        'serial_available',
                        {
                            xml:
                                `<block type="serial_write_data">
                                    <value name="text">
                                        <shadow type="basic_string">
                                            <field name="VALUE">Hello world!</field>
                                        </shadow>
                                    </value>
                                </block>`
                        },
                        'serial_write_newline',
                        'serial_read_line',
                        'serial_read_until',
                        'basic_string'
                    ]
                }
            ]
        }
    ]
}

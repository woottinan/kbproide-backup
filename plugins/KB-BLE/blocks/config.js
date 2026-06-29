module.exports = [
    {
        name: "KB-BLE",
        blocks: [
            // 🔵 โซนสีน้ำเงิน (ESP32 Only) - BLE Setup
            {
                xml:
                    `<label text="1. ESP32 / ESP32-C3 Only - BLE Gamepad Setup"></label>
                    <block type="pb_blegamepad_init">
                        <field name="NAME">PB-01</field>
                    </block>`
            },

            // 🟣 โซนสีม่วง - Read Data
            'pb_blegamepad_get_cmd',

            {
                xml:
                    `<label text="1.1 Gamepad Mode Edit"></label>`
            },
            'pb_blegamepad_get_drive_speed',
            'pb_blegamepad_get_turn_speed',

            {
                xml:
                    `<label text="1.2 Gamepad(4 Button)"></label>`
            },

            'pb_blegamepad_get_speed_level',

             {
                xml:
                    `<label text="2.Joystick Mode"></label>`
            },
            // 🟠 โซนสีส้ม (ESP32 Only) - Joystick
            'pb_joystick_dual_mode',
            {
                xml:
                    `<block type="pb_joystick_dual_axis">
                        <field name="AXIS">LY</field>
                    </block>`
            },
            {
                xml:
                    `<label text="2.1 Joystick Modes (Pro)"></label>
                    <block type="pb_ble_tankdrive_calc">
                        <value name="MINSPEED">
                            <shadow type="math_number">
                                <field name="NUM">0</field>
                            </shadow>
                        </value>
                        <value name="MAXSPEED">
                            <shadow type="math_number">
                                <field name="NUM">100</field>
                            </shadow>
                        </value>
                    </block>
                    <block type="pb_ble_tankdrive_left_speed"></block>
                    <block type="pb_ble_tankdrive_right_speed"></block>
                    <block type="pb_ble_singlestick_dual">
                        <value name="MINSPEED">
                            <shadow type="math_number">
                                <field name="NUM">0</field>
                            </shadow>
                        </value>
                        <value name="MAXSPEED">
                            <shadow type="math_number">
                                <field name="NUM">100</field>
                            </shadow>
                        </value>
                    </block>
                    `
            },
            {
                xml:
                    `<block type="pb_ble_arcade_mix">
                        <field name="SIDE">LEFT</field>
                        <value name="FORWARD">
                            <shadow type="math_number">
                                <field name="NUM">0</field>
                            </shadow>
                        </value>
                        <value name="TURN">
                            <shadow type="math_number">
                                <field name="NUM">0</field>
                            </shadow>
                        </value>
                    </block>`
            },


            {
                xml:
                    `<label text="3.PuppyBot Receiver (Serial1)"></label>
                    <block type="read_puppybot_receiver"></block>
                    <block type="read_puppybot_receiver_low"></block>
                    <block type="read_puppybot_receiver_high"></block>
                    <block type="read_puppybot_packet"></block>`
            },

            // 🟢 โซนสีเขียว - Serial (All Boards)
            {
                xml:
                    `<label text="Serial (PuppyBot Boards)"></label>
                    <block type="puppybot_receiver">
                        <value name="RX_PIN">
                            <shadow type="math_number">
                                <field name="NUM">13</field>
                            </shadow>
                        </value>
                        <value name="TX_PIN">
                            <shadow type="math_number">
                                <field name="NUM">12</field>
                            </shadow>
                        </value>
                    </block>`
            },
            {
                xml:
                    `<label text="PicoMini Only"></label>
                    <block type="pico_mini_transmitter_setup"></block>`
            },
            {
                xml:
                    `<block type="pico_mini_transmitter_write">
                        <value name="VALUE">
                            <shadow type="text">
                                <field name="TEXT">Hello</field>
                            </shadow>
                        </value>
                        <field name="NEWLINE">TRUE</field>
                    </block>`
            },

            // 🟢 โซนสีเขียวเข้ม - Math Helpers (All Boards)
            {
                xml:
                    `<label text="Math Helpers (All Boards)"></label>
                    <block type="pb_ble_deadzone">
                        <value name="VALUE">
                            <shadow type="math_number">
                                <field name="NUM">0</field>
                            </shadow>
                        </value>
                        <value name="THRESH">
                            <shadow type="math_number">
                                <field name="NUM">15</field>
                            </shadow>
                        </value>
                    </block>`
            },
            {
                xml:
                    `<block type="kb_bit_and">
                        <value name="A">
                            <shadow type="math_number">
                                <field name="NUM">0</field>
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
                    `<block type="pb_ble_limit_speed">
                        <value name="VALUE">
                            <shadow type="math_number">
                                <field name="NUM">0</field>
                            </shadow>
                        </value>
                        <value name="MINSPEED">
                            <shadow type="math_number">
                                <field name="NUM">40</field> </shadow>
                        </value>
                        <value name="MAXSPEED">
                            <shadow type="math_number">
                                <field name="NUM">100</field>
                            </shadow>
                        </value>
                    </block>`
            },
            {
                xml:
                    `<block type="pb_ble_ramp_linear">
                        <value name="PREV">
                            <shadow type="math_number">
                                <field name="NUM">0</field>
                            </shadow>
                        </value>
                        <value name="TARGET">
                            <shadow type="math_number">
                                <field name="NUM">100</field>
                            </shadow>
                        </value>
                        <value name="ALPHA_NUM">
                            <shadow type="math_number">
                                <field name="NUM">1</field>
                            </shadow>
                        </value>
                        <value name="ALPHA_DEN">
                            <shadow type="math_number">
                                <field name="NUM">10</field>
                            </shadow>
                        </value>
                    </block>`
            },
            {
                xml:
                    `<block type="kb_abs">
                        <value name="X">
                            <shadow type="math_number">
                                <field name="NUM">-10</field>
                            </shadow>
                        </value>
                    </block>`
            },

            // 🟡 โซนสีเหลือง - Utility (All Boards)
            {
                xml:
                    `<label text="Utility (All Boards)"></label>
                    <block type="pb_ble_dynamic_note">
                        <field name="LINES">1</field>
                        <field name="L1">...</field>
                    </block>`
            },
            {
                xml:
                    `<block type="pb_ble_servo_step">
                        <field name="CH">1</field>
                        <field name="DIR">INC</field>
                        <value name="STEP">
                            <shadow type="math_number">
                                <field name="NUM">1</field>
                            </shadow>
                        </value>
                        
                        <field name="DELAY">50</field>

                        <value name="MIN">
                            <shadow type="math_number">
                                <field name="NUM">0</field>
                            </shadow>
                        </value>
                        <value name="MAX">
                            <shadow type="math_number">
                                <field name="NUM">180</field>
                            </shadow>
                        </value>
                    </block>`
            },
        ]
    }
];

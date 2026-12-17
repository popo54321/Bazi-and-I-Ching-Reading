package io.github.popo54321.destinyatlas;

import android.os.Bundle;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        // The app's own plugin, for "Print my year" (PrinterPlugin.java).
        registerPlugin(PrinterPlugin.class);
        super.onCreate(savedInstanceState);
    }
}

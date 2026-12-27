package com.lfantstudio.okoling;

import android.app.PendingIntent;
import android.content.Intent;
import android.os.Build;
import android.service.quicksettings.Tile;
import android.service.quicksettings.TileService;

/** "🎤 Fordít" gomb a lehúzható menüben. Zárt telefonon NEM old fel: a fordító a zár fölött nyílik meg. */
public class TranslateTile extends TileService {
    // megjegyezzük, be van-e téve (a Fordító menü ennek alapján írja ki, hogy kész)
    @Override public void onTileAdded() { getSharedPreferences("sg", MODE_PRIVATE).edit().putBoolean("tile", true).apply(); }
    @Override public void onTileRemoved() { getSharedPreferences("sg", MODE_PRIVATE).edit().putBoolean("tile", false).apply(); }
    @Override public void onStartListening() {
        getSharedPreferences("sg", MODE_PRIVATE).edit().putBoolean("tile", true).apply();
        Tile t = getQsTile();
        if (t != null) { t.setState(Tile.STATE_INACTIVE); t.updateTile(); }
    }

    @Override public void onClick() {
        Intent i = new Intent(this, QuickActivity.class)
            .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP)
            .putExtra(QuickActivity.EXTRA_LISTEN, true);
        if (Build.VERSION.SDK_INT >= 34) {
            PendingIntent pi = PendingIntent.getActivity(this, 1, i, PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
            startActivityAndCollapse(pi);
        } else {
            startActivityAndCollapse(i);
        }
    }
}

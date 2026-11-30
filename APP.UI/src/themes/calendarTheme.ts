import { createTheme } from '@mui/material/styles'
import { PaletteColorOptions } from '@mui/material'
import colorConfigs from '../configs/colorConfigs';

const { palette } = createTheme();
const { augmentColor } = palette;

const createColor = (mainColor: any) => augmentColor({ color: { main: mainColor } });

declare module '@mui/material/styles' {
  interface CustomPalette {
    primary: PaletteColorOptions;
    secondary: PaletteColorOptions;
    info: PaletteColorOptions;
  }
  interface Palette extends CustomPalette {}
  interface PaletteOptions extends CustomPalette {}
}

declare module '@mui/material/Button' {
  interface ButtonPropsColorOverrides {
    primary: true;
    secondary: true;
    info: true;
  }
}

export const calendarTheme = createTheme({
  palette: {
    primary: createColor(colorConfigs.calendar),
    secondary: createColor(colorConfigs.primary),
    info: createColor(colorConfigs.info)
  },
});

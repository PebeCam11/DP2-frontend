import { useEditor } from '@craftjs/core'
import { Box, Button, Grid, Paper } from '@mui/material';
import React, { useEffect } from 'react'
import colorConfigs from '../../configs/colorConfigs';
import { useDispatch, useSelector } from 'react-redux';

export const SettingsPanel = () => {

  const { actions, selected, isEnabled } = useEditor((state, query) => {
    let currentNodeId;
    state.events.selected?.forEach((val) => { currentNodeId = val; });
    let selected;
    if (currentNodeId) {
      selected = {
        id: currentNodeId,
        name: state.nodes[currentNodeId].data.props.name,
        toolbar: state.nodes[currentNodeId].related && 
                  state.nodes[currentNodeId].related.toolbar
      }
    }
    return {
      selected,
      isEnabled: state.options.enabled
    }
  })
  
  return (
    <>
      {isEnabled && selected &&
        <Paper sx={{ height: '100%', maxHeight: 'calc(100vh - 370px)', overflowY: 'auto', backgroundColor: 'white', borderRadius: '10px' }}>
          <Box sx={{ zIndex: 1000, top: 0, position: 'sticky', px: 2, py: 1.5, border: '1px solid gray', borderTopRightRadius: '5px', borderTopLeftRadius: '5px', backgroundColor: colorConfigs.primary, color: 'white', fontWeight: 600 }}>
            {selected.name}
          </Box>
          <Box sx={{ p: 2 }}>
            {
              selected.toolbar && React.createElement(selected.toolbar)
            }
            <Box>
              {selected.id != 'ROOT' 
                ? <Button
                    variant="contained"
                    color="secondary"
                    onClick={() => actions.delete(selected.id)}
                  >
                    Eliminar
                  </Button> 
                : null}
            </Box>
          </Box>
        </Paper>
      }
    </>
  )
}
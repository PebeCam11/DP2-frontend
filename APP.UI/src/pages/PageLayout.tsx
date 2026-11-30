import React from 'react';
import { Box, Tab, Tabs } from '@mui/material';
import { useState } from 'react';
import colorConfigs from '../configs/colorConfigs';
import { useNavigate } from 'react-router-dom';

export type ITab = {
  value: number;
  title: string;
  tab: () => JSX.Element;
  url: string;
  visible?: true
}

interface IPageLayout {
  tabs?: ITab[];
  selectedTab: number;
}

export const PageLayout = ({ tabs = [], selectedTab  }: IPageLayout) => {
  const navigate = useNavigate();
  return (
    <>
      {
        tabs.length > 1 ? 
          <>
            <Tabs
              value={selectedTab}
              onChange={(e, value) => navigate(tabs.find((t) => t.value == value)!.url)}
              indicatorColor="primary"
              textColor="primary"
            >
              {
                tabs.map(({ title, visible }) => (visible || visible === undefined ? <Tab label={ title } /> : <Tab label={ title } sx={{ display: 'none' }} />))
              }
            </Tabs>
            <Box sx={{ height: '1px', backgroundColor: colorConfigs.gray }}></Box>
            {
              tabs.map(({ value, tab: Tab }) => {
                return (
                  <>
                  
                    { selectedTab === value && <Tab /> }
                    
                  </>
                )
              })
            }
          </> 
        : tabs.length == 1 ? tabs.map(({ tab: Tab, visible }) => (visible ? <Tab /> : null))
        : null
      }
    </>
  )
}
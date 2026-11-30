import { Box, Breadcrumbs, Typography } from '@mui/material'
import React, { useEffect, useState } from 'react'
import colorConfigs from '../configs/colorConfigs'
import { Link } from 'react-router-dom';

type IBreadLink = {
  name: string;
  path?: string;
}

interface IBreadComponent {
  links: IBreadLink[]
}

export const BreadComponent = (props: IBreadComponent) => {
  const [ breadcrumb, setBreadcrumb ] = useState<IBreadLink[]>(props.links);

  useEffect(() => {
    setBreadcrumb(props.links);
  }, [props]);

  return (
    <>
      {breadcrumb.length >= 1 ?
        <Breadcrumbs 
          maxItems={ breadcrumb.length } 
          aria-label='breadcrumb'
          sx={{
            paddingLeft: '10px',
            paddingRight: '10px',
            paddingTop: '5px',
            paddingBottom: '5px',
            zIndex: 2000
          }}
        >
          {breadcrumb.map(({ name, path }: IBreadLink) => {
            return (
              <>
                {path ? <Link to={ path } style={{ textDecoration: 'none', fontSize: 12 }}>{ name }</Link>
                : <Typography>{ name }</Typography>}
              </>
            )
          })}
        </Breadcrumbs> : null
      }
    </>
  )
}
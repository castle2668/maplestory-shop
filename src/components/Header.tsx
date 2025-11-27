'use client'

import GitHubIcon from '@mui/icons-material/GitHub'
import HomeIcon from '@mui/icons-material/Home'
import InventoryIcon from '@mui/icons-material/Inventory'
import LoginIcon from '@mui/icons-material/Login'
import MenuIcon from '@mui/icons-material/Menu'
import ShoppingCartIcon from '@mui/icons-material/ShoppingCart'
import AppBar from '@mui/material/AppBar'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Container from '@mui/material/Container'
import Drawer from '@mui/material/Drawer'
import IconButton from '@mui/material/IconButton'
import List from '@mui/material/List'
import ListItem from '@mui/material/ListItem'
import ListItemButton from '@mui/material/ListItemButton'
import ListItemText from '@mui/material/ListItemText'
import Stack from '@mui/material/Stack'
import { useTheme } from '@mui/material/styles'
import Toolbar from '@mui/material/Toolbar'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState } from 'react'

const navItems = [
  { href: '/', label: '首頁', icon: <HomeIcon /> },
  { href: '/category', label: '所有商品', icon: <InventoryIcon /> },
  { href: '/customerOrder', label: '購物車', icon: <ShoppingCartIcon /> },
  {
    href: 'https://github.com/castle2668',
    label: '關於作者',
    icon: <GitHubIcon />,
    external: true,
  },
  { href: '/login', label: '登入', icon: <LoginIcon /> },
]

const Header = () => {
  const pathname = usePathname()
  const theme = useTheme()
  const [mobileOpen, setMobileOpen] = useState(false)

  const handleDrawerToggle = () => {
    setMobileOpen(!mobileOpen)
  }

  const drawer = (
    <Box onClick={handleDrawerToggle} sx={{ textAlign: 'center' }}>
      <List>
        {navItems.map(item => (
          <ListItem key={item.href}>
            <ListItemButton
              component={item.external ? 'a' : Link}
              href={item.href}
              target={item.external ? '_blank' : undefined}
              rel={item.external ? 'noopener noreferrer' : undefined}
              sx={{
                color:
                  pathname === item.href
                    ? theme.palette.primary.main
                    : 'inherit',
                '&:hover': {
                  color: theme.palette.primary.main,
                },
              }}
            >
              <Stack direction="row" spacing={1}>
                {item.icon}
                <ListItemText primary={item.label} />
              </Stack>
            </ListItemButton>
          </ListItem>
        ))}
      </List>
    </Box>
  )

  return (
    <>
      <AppBar
        position="fixed"
        sx={{
          backgroundColor: 'white',
          color: 'inherit',
          borderBottom: '3px solid #d3d3d3',
          boxShadow: '0 3px 10px rgba(0, 0, 0, 0.15)',
          minHeight: 64,
        }}
      >
        <Container maxWidth="lg">
          <Stack
            height={64}
            direction="row"
            justifyContent="space-between"
            alignItems="center"
          >
            {/* Menu Button */}
            <IconButton
              color="inherit"
              aria-label="open drawer"
              onClick={handleDrawerToggle}
              sx={{ display: { xs: 'flex', md: 'none' } }}
            >
              <MenuIcon />
            </IconButton>
            {/* Logo */}
            <Box
              component={Link}
              href="/"
              sx={{
                backgroundImage: 'url(/images/MapleStory.svg)',
                backgroundSize: 'contain',
                backgroundRepeat: 'no-repeat',
                backgroundPosition: 'left top',
                width: '130px',
                height: '50px',
                display: 'block',
                textIndent: '101%',
                overflow: 'hidden',
                whiteSpace: 'nowrap',
                mx: { xs: 'auto', md: 0 },
                textAlign: { xs: 'center', md: 'left' },
              }}
            >
              MapleStory
            </Box>
            {/* Navigation Buttons */}
            <Box sx={{ display: { xs: 'none', md: 'flex' }, gap: 2 }}>
              {navItems.map(item => (
                <Button
                  key={item.href}
                  component={item.external ? 'a' : Link}
                  href={item.href}
                  target={item.external ? '_blank' : undefined}
                  rel={item.external ? 'noopener noreferrer' : undefined}
                  startIcon={item.icon}
                  sx={{
                    color:
                      pathname === item.href
                        ? theme.palette.primary.main
                        : 'inherit',
                    fontWeight: 'bold',
                    position: 'relative',
                    '&:hover': {
                      color: theme.palette.primary.main,
                      '&::after': {
                        content: '""',
                        position: 'absolute',
                        width: '100%',
                        bottom: '-4px',
                        borderBottom: '3px solid #c1170c',
                      },
                    },
                    ...(pathname === item.href && {
                      '&::after': {
                        content: '""',
                        position: 'absolute',
                        width: '100%',
                        bottom: '-4px',
                        borderBottom: '3px solid #c1170c',
                      },
                    }),
                  }}
                >
                  {item.label}
                </Button>
              ))}
            </Box>
          </Stack>
        </Container>
      </AppBar>
      <Box component="nav">
        <Drawer
          variant="temporary"
          open={mobileOpen}
          onClose={handleDrawerToggle}
          ModalProps={{ keepMounted: true }}
          sx={{
            display: { xs: 'block', md: 'none' },
            '& .MuiDrawer-paper': { width: 240 },
          }}
        >
          {drawer}
        </Drawer>
      </Box>
      <Box height={64} />
    </>
  )
}

export default Header
